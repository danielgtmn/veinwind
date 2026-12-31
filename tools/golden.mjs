// Rebuilds the expected output in tests/golden from the original.
// Usage: node tools/golden.mjs <installed tailwindcss npm package>
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const npm = resolve(process.argv[2])
const { compile } = await import(pathToFileURL(join(npm, 'dist/lib.mjs')))
const golden = new URL('../tests/golden/', import.meta.url)
const loadStylesheet = async (id) => {
  const name = id === 'tailwindcss' ? 'index.css' : id.replace(/^(tailwindcss|\.)\//, '').replace(/(\.css)?$/, '.css')
  const path = join(npm, name)
  return { path, base: npm, content: readFileSync(path, 'utf8') }
}
const input = (name) => readFileSync(new URL(name, golden), 'utf8')
const cases = [
  ['@import "tailwindcss";', 'classes.txt', 'classes.css'],
  [input('custom.css'), 'custom.txt', 'custom.out.css'],
  [input('values.css'), 'values.txt', 'values.out.css'],
]
for (const [css, names, out] of cases) {
  const c = await compile(css, { loadStylesheet })
  const text = c.build(input(names).split(/\s+/).filter(Boolean))
  // the first line is the banner, which differs on purpose
  writeFileSync(new URL(out, golden), text.slice(text.indexOf('\n') + 1))
}
