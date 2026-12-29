// This function runs in a dedicated worker. Player code runs only inside QuickJS.
// Neither the browser's globals nor the compiler are exposed to the player's program.
function startChecker() {
  const { ts, declarations } = self
  const engine = self.newMachine()
  const options = {
    strict: true, noLib: true, skipLibCheck: true, types: [], noEmitOnError: true,
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Node10,
    exactOptionalPropertyTypes: true, useDefineForClassFields: true
  }
  const parse = (name, source) => ts.createSourceFile(name, source, options.target, true)
  const files = {
    'lib.d.ts': parse('lib.d.ts', declarations),
    'records.ts': parse('records.ts', 'export type Observation = { star: string }')
  }
  const host = {
    fileExists: name => Object.hasOwn(files, name),
    readFile: name => files[name]?.text,
    getSourceFile: name => files[name],
    writeFile() {}, getDefaultLibFileName: () => 'lib.d.ts',
    getCurrentDirectory: () => '', getDirectories: () => [],
    getCanonicalFileName: name => name, useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n'
  }
  const assertions = [
    'type Check<Passes extends true> = Passes',
    'type Same<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends',
    '  (<Value>() => Value extends Right ? 1 : 2) ? true : false'
  ].join('\n')
  let previousProgram

  function compile(source, contracts, playground = false) {
    const usesImport = source.startsWith('import ')
    const checks = (playground ? '' : assertions + '\n') + contracts
    // Imported names are private to the importing file.
    const delivery = files['delivery.ts'] = parse('delivery.ts', usesImport ? source + '\n' + checks : source)
    function bypassesCheck(node) {
      if (node.kind === ts.SyntaxKind.AnyKeyword) return true
      if (ts.isAsExpression(node) || ts.isTypeAssertionExpression(node)) return node.type.getText(delivery) !== 'const'
      return ts.forEachChild(node, bypassesCheck)
    }
    if (!playground && (/@ts-(ignore|nocheck|expect-error)/.test(source) || bypassesCheck(delivery))) {
      return { issue: 'guard', detail: 'Keep the type checks switched on. Use a specific type or narrow the value before using it.' }
    }
    const tests = files['checks.ts'] = parse('checks.ts', usesImport ? '' : checks)
    const program = ts.createProgram(Object.keys(files), options, host, previousProgram)
    previousProgram = program
    const problem = program.getSyntacticDiagnostics(delivery)[0] || program.getSemanticDiagnostics(delivery)[0]
    if (problem) {
      const { line } = delivery.getLineAndCharacterOfPosition(problem.start ?? 0)
      return { issue: 'type', line: line + 1, code: problem.code,
        detail: ts.flattenDiagnosticMessageText(problem.messageText, ' ').slice(0, 360) }
    }
    const contract = program.getSyntacticDiagnostics(tests)[0] || program.getSemanticDiagnostics(tests)[0]
    if (contract) return { issue: 'contract', detail: ts.flattenDiagnosticMessageText(contract.messageText, ' ').slice(0, 280) }
    return { javascript: ts.transpileModule(source, { compilerOptions: options }).outputText }
  }

  async function run(javascript, probe, expected, outputLimit = 2000, includeLog = false) {
    const machine = await engine
    const context = machine.newContext()
    const runtime = context.runtime
    runtime.setMemoryLimit(12 * 1024 * 1024)
    runtime.setMaxStackSize(384 * 1024)
    const deadline = Date.now() + 400
    runtime.setInterruptHandler(() => Date.now() > deadline)
    try {
      const execute = source => {
        const result = context.evalCode(source)
        if (result.error) {
          try { throw new Error(context.getString(result.error).slice(0, 240)) }
          finally { result.error.dispose() }
        }
        try { return context.getString(result.value) }
        finally { result.value.dispose() }
      }
      execute(javascript + '\n;let __receipt; Promise.resolve(' + probe +
        ').then(value => __receipt = JSON.stringify(value)); "sent"')
      const pending = runtime.executePendingJobs(1000)
      if (pending.error) {
        pending.error.dispose()
        throw new Error('jobs')
      }
      const actual = execute('String(__receipt).slice(0, ' + (outputLimit + 1) + ')')
      if (actual.length > outputLimit) return {issue: 'limit', detail: 'Too much output. Try logging fewer values or drawing fewer frames.'}
      const result = expected === undefined || actual === JSON.stringify(expected) ? { ok: true, actual }
        : { issue: 'output', actual: actual.slice(0, 160), expected: JSON.stringify(expected) }
      if (includeLog) result.log = execute('String(__prints.join("\\n")).slice(0, 2000)')
      return result
    } catch (error) {
      const detail = /interrupted|stack overflow|out of memory|jobs/.test(error.message)
        ? 'The program reached its limit. Check that loops and recursive calls can finish.'
        : 'The program stopped. ' + error.message
      return {issue: 'runtime', detail}
    } finally { context.dispose() }
  }

  // Only plain data leaves the sandbox. Each challenge case gets its own fresh
  // context, so mutating an input or a global cannot affect a later test.
  async function testFunction(javascript, name, cases) {
    const results = []
    const source = toolsForStudio([]) + javascript
    for (const {inputs, expected} of cases) {
      const args = JSON.stringify(JSON.stringify(inputs))
      const result = await run(source, name + '(...JSON.parse(' + args + '))', expected, 2000, true)
      results.push(result)
      if (result.issue && result.issue !== 'output') break
    }
    return {ok: results.every(test => test.ok), results}
  }

  function toolsForStudio(names) {
    return [
      'const __prints = [], __frames = [];',
      'function __print(...values) {',
      '  if (__prints.length >= 100) throw Error("Print at most 100 lines at a time.");',
      '  __prints.push(values.map(value => {',
      '    if (typeof value !== "object") return String(value);',
      '    try { return JSON.stringify(value) } catch { return "[circular object]" }',
      '  }).join(" "));',
      '}',
      'const console = {log: __print, warn: __print, error: __print};',
      ...names.map(name => 'function ' + name + '(...args) {' +
        'if (__frames.length >= 32) throw Error("Draw up to 32 pictures per run.");' +
        '__frames.push([' + JSON.stringify(name) + ', ...JSON.parse(JSON.stringify(args))]); }')
    ].join('\n') + '\n'
  }

  self.onmessage = async ({ data }) => {
    try {
      const { source, contracts = '', probe, expected, examples = [], studio, cases } = data
      const consoleTypes = 'declare const console: { log(...args: unknown[]): void; warn(...args: unknown[]): void; error(...args: unknown[]): void };\n'
      const result = compile(source, (studio || cases ? consoleTypes : '') + contracts, !!studio)
      if (result.issue) return self.postMessage(result)
      if (cases) return self.postMessage(await testFunction(result.javascript, data.name, cases))
      if (studio) {
        const output = await run(toolsForStudio(studio) + result.javascript, '({prints: __prints, frames: __frames})', undefined, 65536)
        return self.postMessage(output.ok ? {ok: true, output: JSON.parse(output.actual)} : output)
      }
      const base = probe ? await run(result.javascript, probe, expected) : { ok: true }
      if (!base.ok) return self.postMessage(base)
      for (const example of examples) {
        const alternate = compile(example.source, contracts)
        const checked = alternate.issue ? alternate : await run(alternate.javascript, probe, example.expected)
        if (!checked.ok) return self.postMessage({ ...checked, example: example.clue })
      }
      self.postMessage(base)
    } catch {
      self.postMessage({ issue: 'limit', detail: 'The checker ran out of room. Try a smaller expression or reset this delivery.' })
    }
  }
}
