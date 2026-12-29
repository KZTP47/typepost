const {read, start} = require('./helpers/checker.cjs')
const assert = require('node:assert/strict')
const {test, after} = require('node:test')
const {verify, stop} = start()
after(stop)
const {projects, studioTask, frameError} = Function(read('projects') + '\nreturn {projects, studioTask, frameError}')()
const run = source => verify({...studioTask(), source})

test('all guided project steps generate valid previews and meet their own objectives', async () => {
  for (const project of projects) {
    assert.equal(frameError([project.id, ...project.example]), '', project.id)
    for (const [goal, hint, source, check] of project.steps) {
      const result = await run(source)
      assert.ok(result.ok, JSON.stringify({source, result}))
      const frames = result.output.frames
      assert.ok(goal && hint && frames.length > 0)
      for (const frame of frames) {
        assert.equal(frame[0], project.id)
        assert.equal(frameError(frame), '', project.id + ' ' + JSON.stringify(frame))
      }
      const stack = frames.map(row => row.slice(1))
      assert.ok(stack.some(args => check(args, stack)), project.id + ' ' + goal)
    }
  }
})

test('output preserves snapshots and logs, rejects malformed drawings and bounds runaway programs', async () => {
  const result = await run('const lights: Ink[] = ["gold"]; lanterns(lights); lights[0] = "off"; lanterns(lights); console.log("Kit", {n: 2});')
  assert.deepEqual(result.output, {frames:[['lanterns',['gold']],['lanterns',['off']]],prints:['Kit {"n":2}']})
  assert.equal((await run('const count: number = "two"')).issue, 'type')
  assert.equal((await run('while (true) {}')).issue, 'runtime')
  assert.equal((await run('for(let i = 0; i < 100; i++) mosaic(["B"])')).issue, 'runtime')
  assert.ok((await run('console.log(5 + 2)')).ok)
  for (const invalid of [null, ['postcard','P','Note','unknown',2],['postcard',{},'Note','night',8],
    ['mosaic',['BY','B']],['forecast',[3,NaN]],['skyline',[-2]],['ticket','A',0,1],['sail',[[1,2],[-1,4]]],
    ['lanterns',['green']],['maze',['S#F','.#.','.#.']],['maze',['S.F','SSS','...']]]) assert.ok(frameError(invalid))
})
