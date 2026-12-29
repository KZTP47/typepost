const {read, start} = require('./helpers/checker.cjs')
const assert = require('node:assert/strict')
const {test, after} = require('node:test')
const {verify, stop} = start()
after(stop)
const challenges = Function(read('challenges') + '\nreturn challenges')()
const task = (item, source = item.solution, cases = item.cases) => ({source, contracts: item.contract, name: item.name, cases})

test('practice solutions pass every public and extra case with their declared types', async () => {
  const failures = []
  assert.equal(new Set(challenges.map(item => item.id)).size, challenges.length)
  for (const item of challenges) {
    assert.ok(item.cases.length >= 6 && item.hint && item.starter && item.title, item.id)
    assert.equal(new Set(item.cases.map(c => JSON.stringify(c.inputs))).size, item.cases.length, item.id)
    const result = await verify(task(item))
    if (!result.ok) failures.push({id:item.id, ...result})
  }
  console.log(challenges.length, 'problems with', challenges.reduce((count, item) => count + item.cases.length, 0), 'cases')
  assert.deepEqual(failures, [])
})
test('practice supports alternate functions, checks types and spots answers tailored to the examples', async () => {
  const first = challenges[0]
  assert.ok((await verify(task(first, 'const countMail = (items: number[]) => items.reduce((a,b) => a+b, 0)'))).ok)
  assert.equal((await verify(task(first, 'function countMail() { return "8" }'))).issue, 'contract')
  assert.equal((await verify(task(first, 'function countMail(input: any) { return 0 }'))).issue, 'guard')
  const wrong = await verify(task(first, 'function countMail(input: number[]) { return input.length ? 8 : 0 }'))
  assert.ok(wrong.results.slice(0, 2).every(test => test.ok))
  assert.ok(!wrong.ok)
  assert.equal(wrong.results[2].expected, '0')
  const custom = await verify(task(first, first.solution, [{inputs: [[1024, 17]]}]))
  assert.equal(custom.results[0].actual, '1041')
  const logged = await verify(task(first, first.solution.replace('let total', 'console.log(bags); let total')))
  assert.equal(logged.results[0].log, '[3,1,4]')
  assert.equal(logged.results[1].log, '[]')
  const loop = await verify(task(first, 'function countMail(): number { while (true) {} }'))
  assert.equal(loop.results[0].issue, 'runtime')
  assert.ok((await verify(task(first))).ok)
})

test('sorting rules use the real checker and keep each eight-parcel shift solvable', async () => {
  const {sortingShift, sorterContract} = Function(read('sorter') + '\nreturn {sortingShift, sorterContract}')()
  for (let round = 0; round < 8 * 7; round++) {
    const shift = sortingShift(round)
    assert.equal(shift.cases.length, 8)
    assert.ok(new Set(shift.cases.map(item => item.expected)).size > 1)
    const result = await verify({source:shift.solution, name:'sortMail', contracts:sorterContract, cases:shift.cases})
    assert.ok(result.ok, JSON.stringify({round, shift, result}))
  }
})
