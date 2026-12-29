// The generated classic scripts also work from file URLs on a disconnected machine.
const { readFileSync, writeFileSync } = require('node:fs')
const path = require('node:path')
const { buildSync } = require('esbuild')
const library = path.dirname(require.resolve('typescript'))
const modules = path.resolve(library, '../..')
const out = path.resolve(__dirname, '../game/vendor')
const declarations = new Map()

function include(name) {
  if (declarations.has(name)) return
  const source = readFileSync(path.join(library, 'lib.' + name + '.d.ts'), 'utf8')
  declarations.set(name, source.replace(/^\/\/\/ <reference .+$/gm, '').replace(/\/\*\*[\s\S]*?\*\//g, ''))
  for (const [, next] of source.matchAll(/<reference lib="([^"]+)"/g)) include(next)
}
include('es2022')

function bundle(contents, minify) {
  return buildSync({
    stdin: { contents, resolveDir: out },
    nodePaths: [modules], bundle: true, minify, write: false,
    platform: 'browser', format: 'iife', target: 'es2022', legalComments: 'inline'
  }).outputFiles[0].text
}

const engine = bundle(`
  import variant from '@jitl/quickjs-singlefile-browser-release-sync'
  import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
  import ts from 'typescript'
  self.ts = ts
  self.newMachine = () => newQuickJSWASMModuleFromVariant(variant)
`, true)
const source = engine + '\nself.declarations=' + JSON.stringify([...declarations.values()].join('\n')) + ';'
writeFileSync(path.join(out, 'checker.js'), '// TypeScript 5.9.3 and QuickJS. See adjacent licenses.\nglobalThis.checkerSource=' + JSON.stringify(source) + ';\n')
const kits = bundle(`
  import { create as makeBag } from './object-storage/index.mjs'
  import { create as dragPieces } from './pointer-drag/index.mjs'
  globalThis.GameAnything = { makeBag, dragPieces }
`, false)
writeFileSync(path.join(out, 'game-anything.js'), '// HKUDS Game-Anything. See object-storage and pointer-drag licenses.\n' + kits)
