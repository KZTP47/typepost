// Test the exact worker and pinned browser runtime used in the published game.
const fs = require('node:fs')
const path = require('node:path')
const { Worker } = require('node:worker_threads')
const { once } = require('node:events')
const assert = require('node:assert/strict')
const read = file => fs.readFileSync(path.join(__dirname, '../game', file + '.js'), 'utf8')
require('../game/vendor/checker.js')
const { route, prepare } = Function(['route','coast','rail','town','night'].map(read).join('\n') + '\nreturn {route,prepare}')()
const guides = Function(read('walkthroughs') + '\nreturn walkthroughs')()
const dialogue = Function(read('letters') + '\nreturn kitLines')()
const worker = new Worker(`
  const {parentPort} = require('node:worker_threads')
  global.self = global
  global.process = undefined
  self.postMessage = data => parentPort.postMessage(data)
  parentPort.on('message', data => self.onmessage({data}));
  ${checkerSource}
  ${read('checker-worker')}
  startChecker()
`, {eval:true})
async function verify(task) {
  worker.postMessage(task)
  const [result] = await once(worker,'message')
  return result
}
async function run() {
  let wrong = 0, correct = 0, failed = 0
  assert.ok(route.length, 'The route needs at least one stop')
  assert.equal(route.length, dialogue.length, 'Each stop needs a set of lines for Kit')
  const ids = route.flatMap(stop => stop.deliveries.map(lesson => lesson.id))
  assert.equal(new Set(ids).size, ids.length, 'Each delivery needs a unique save ID')
  assert.deepEqual(Object.keys(guides).sort(), [...ids].sort(), 'Check for missing or obsolete walkthroughs')
  for (const [index, stop] of route.entries()) {
    assert.ok(stop.deliveries.length, stop.place + ' has no deliveries')
    assert.equal(stop.deliveries.length, dialogue[index].length + 1, 'Check the dialogue at ' + stop.place)
    for (const lesson of stop.deliveries) {
      assert.ok(guides[lesson.id], 'Missing worked step for ' + lesson.id)
      assert.equal(lesson.template.split('§').length,2)
      const task = prepare(lesson,lesson.answer)
      const result = await verify(task)
      if (!result.ok) {
        console.log('Rejected example', lesson.id, task.source, result)
        failed++
      } else correct++
      for (const piece of lesson.pieces ?? []) {
        if (piece === lesson.answer) continue
        const check = await verify(prepare(lesson,piece))
        if (check.ok || check.issue === 'limit') {
          console.log('Check distractor', lesson.id, piece, check)
          failed++
        } else wrong++
      }
    }
  }
  for (const example of ["'Pip'", '"Pip"', '`Pip`']) assert.ok((await verify(prepare(route[0].deliveries[0],example))).ok)
  const lesson = id => route.flatMap(stop => stop.deliveries).find(item => item.id === id)
  for (const [id, answer] of [['1.4','"Jo"'],['2.2','7'],['2.6','>='],['2.6','==='],['3.1','true'],['3.8','hour <= 5'],['3.8','hour === 5'],['5.6','weight >= 7']]) {
    const result = await verify(prepare(lesson(id),answer))
    assert.ok(result.example, 'Missing counterexample for ' + id + ' ' + answer)
  }
  assert.ok((await verify(prepare(lesson('3.8'),'5 <= hour'))).ok)
  assert.equal((await verify({source:'while(true) {}',probe:'0',expected:0})).issue, 'runtime')
  assert.ok((await verify({source:'const room = 1',probe:'room',expected:1})).ok)
  console.log({correct, wrong, failed})
  assert.equal(failed, 0)
}
run().catch(error => {console.error(error);process.exitCode = 1}).finally(()=>worker.terminate())
