// Check the static files a player receives, including assets that load late.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readdirSync, statSync } = require('node:fs')
const { join } = require('node:path')
const { assets } = require('../game/assets/manifest.json')
const metadata = require('../ga.json')

const root = join(__dirname, '..')
const assetDirectory = join(root, 'game', 'assets')

test('the Pages and Game-Anything entry points ship together', () => {
  for (const filename of ['index.html', metadata.entry]) {
    assert.ok(statSync(join(root, filename)).size > 0, 'Empty file ' + filename)
  }
  assert.ok(statSync(join(root, '.nojekyll')).isFile())
})

test('each illustration, font and license has a matching file and source', () => {
  const files = readdirSync(assetDirectory).filter(file => file !== 'manifest.json')
  assert.ok(files.length > 0)
  // Compare exact, case-sensitive names even on a case-insensitive filesystem.
  assert.deepEqual(assets.map(asset => asset.path).sort(), files.sort())
  for (const asset of assets) {
    const file = statSync(join(assetDirectory, asset.path))
    assert.ok(file.isFile() && file.size > 0, 'Missing content in ' + asset.path)
    assert.ok(asset.source?.kind && asset.source.license, 'Missing provenance for ' + asset.path)
  }
})
