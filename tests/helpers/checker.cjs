// Execute the shipped TypeScript and QuickJS runtime, without emulating either.
const fs = require('node:fs')
const path = require('node:path')
const { Worker } = require('node:worker_threads')
const { once } = require('node:events')
const read = file => fs.readFileSync(path.join(__dirname, '../../game', file + '.js'), 'utf8')

function start() {
  require('../../game/vendor/checker.js')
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
  return {
    async verify(task) {
      worker.postMessage(task)
      const [result] = await once(worker,'message')
      return result
    },
    stop: () => worker.terminate()
  }
}

module.exports = {read, start}
