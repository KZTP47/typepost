// Use the same suite discovery on Windows, Linux and macOS. An empty glob can
// otherwise make node --test report success without running anything.
const { readdirSync } = require('node:fs')
const { join, resolve } = require('node:path')
const { spawnSync } = require('node:child_process')

const root = resolve(__dirname, '..')
const suites = readdirSync(join(root, 'tests'), { withFileTypes: true })
  .filter(entry => entry.isFile() && /\.[cm]?js$/u.test(entry.name))
  .map(entry => join('tests', entry.name))
  .sort()

if (suites.length === 0) throw new Error('No test suites found in tests/. Check the test filenames.')

// Keep browser runs separate. Node runs the remaining files even after a failure.
const run = spawnSync(process.execPath, ['--test', '--test-concurrency=1', ...suites], {
  cwd: root,
  stdio: 'inherit'
})
if (run.error) throw run.error
process.exitCode = run.status ?? 1
