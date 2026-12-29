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

  function compile(source, contracts) {
    const usesImport = source.startsWith('import ')
    const checks = assertions + '\n' + contracts
    // Imported names are private to the importing file.
    const delivery = files['delivery.ts'] = parse('delivery.ts', usesImport ? source + '\n' + checks : source)
    function bypassesCheck(node) {
      if (node.kind === ts.SyntaxKind.AnyKeyword) return true
      if (ts.isAsExpression(node) || ts.isTypeAssertionExpression(node)) return node.type.getText(delivery) !== 'const'
      return ts.forEachChild(node, bypassesCheck)
    }
    if (/@ts-(ignore|nocheck|expect-error)/.test(source) || bypassesCheck(delivery)) {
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

  async function run(javascript, probe, expected) {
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
          result.error.dispose()
          throw new Error('execution')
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
      const actual = execute('String(__receipt)')
      return actual === JSON.stringify(expected) ? { ok: true, actual }
        : { issue: 'output', actual: actual.slice(0, 160), expected: JSON.stringify(expected) }
    } catch {
      return { issue: 'runtime', detail: 'The sorter stopped before it got a result. Check that the code returns a value and any loop can finish.' }
    } finally { context.dispose() }
  }

  self.onmessage = async ({ data }) => {
    try {
      const { source, contracts = '', probe, expected, examples = [] } = data
      const result = compile(source, contracts)
      if (result.issue) return self.postMessage(result)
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
