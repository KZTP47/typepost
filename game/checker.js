// Load the local runtime in parallel with play. The first answer waits for the
// download, and a failed download can be retried without losing the answer.
let loadingRuntime
function loadRuntime() {
  if (globalThis.checkerSource) return Promise.resolve(true)
  if (loadingRuntime) return loadingRuntime
  loadingRuntime = new Promise(resolve => {
    const script = document.createElement('script')
    const finish = () => {
      clearTimeout(timer)
      script.onload = script.onerror = null
      script.remove()
      loadingRuntime = undefined
      resolve(Boolean(globalThis.checkerSource))
    }
    const timer = setTimeout(finish, 45000)
    script.src = 'vendor/checker.js'
    script.onload = script.onerror = finish
    document.head.append(script)
  })
  return loadingRuntime
}
loadRuntime()

// A blob worker keeps checking off the UI thread, even when opened from disk.
const checkDelivery = (() => {
  let worker
  return async function checkDelivery(task) {
    if (!await loadRuntime()) return {
      issue: 'loading',
      detail: 'The code checker didn’t load. Your answer is safe. Choose Send letter to try loading it again.'
    }
    return new Promise(resolve => {
      const restart = () => {
        worker?.terminate()
        worker = undefined
        resolve({ issue: 'limit', detail: 'The checker stopped. Try a shorter answer, or reload the page to restart it.' })
      }
      const timer = setTimeout(restart, 9000)
      try {
        if (!worker) {
          const blob = new Blob([globalThis.checkerSource, '\n(', startChecker.toString(), ')()'], { type: 'text/javascript' })
          const path = URL.createObjectURL(blob)
          worker = new Worker(path)
          URL.revokeObjectURL(path)
        }
        worker.onmessage = ({ data }) => { clearTimeout(timer); resolve(data) }
        worker.onerror = () => { clearTimeout(timer); restart() }
        worker.postMessage(task)
      } catch { clearTimeout(timer); restart() }
    })
  }
})()
