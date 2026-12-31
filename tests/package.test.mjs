// Tests npm/ with the binary for this machine in npm/bin. DEPS is a folder with vite and postcss installed.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'

const npm = resolve(import.meta.dirname, '../npm')
const deps = createRequire(join(process.env.DEPS, 'x.js'))
const root = mkdtempSync(join(tmpdir(), 'veinwind-'))
mkdirSync(join(root, 'src'))
writeFileSync(join(root, 'index.html'), '<link rel="stylesheet" href="/src/app.css"><p class="p-4 hover:underline">')
writeFileSync(join(root, 'src/app.css'), '@import "tailwindcss";\n@import "./more.css";\n.box { @apply font-bold; }')
writeFileSync(join(root, 'src/more.css'), '.more { color: theme(colors.red.500) }')

test('command line', () => {
  execFileSync(process.execPath, [join(npm, 'cli.js'), '-i', 'src/app.css', '-o', 'out.css', '--silent'], { cwd: root })
  const css = readFileSync(join(root, 'out.css'), 'utf8')
  assert.match(css, /\.p-4 \{/)
  assert.match(css, /\.more \{/)
})

test('postcss', async () => {
  const from = join(root, 'src/app.css')
  const plugin = createRequire(join(npm, 'x.js'))('./postcss.js')
  const r = await deps('postcss')([plugin({ base: root })]).process(readFileSync(from, 'utf8'), { from })
  assert.match(r.css, /\.p-4 \{/)
  assert.ok(r.messages.some((m) => m.type === 'dependency' && m.file.endsWith('more.css')))
})

test('vite', async () => {
  const { build } = await import(pathToFileURL(deps.resolve('vite')).href)
  const { default: veinwind } = await import(pathToFileURL(join(npm, 'vite.mjs')).href)
  await build({ root, configFile: false, logLevel: 'error', plugins: [veinwind()] })
  const assets = join(root, 'dist/assets')
  const css = readdirSync(assets).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(assets, f), 'utf8')).join('')
  assert.match(css, /\.p-4\{/)
  assert.match(css, /\.hover\\:underline/)
  assert.match(css, /\.box\{/)
})
