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
for (const [css, names, out] of [['@import "tailwindcss";', 'classes.txt', 'classes.css'], [readFileSync(new URL('custom.css', golden), 'utf8'), 'custom.txt', 'custom.out.css']]) {
  const c = await compile(css, { loadStylesheet })
  const text = c.build(readFileSync(new URL(names, golden), 'utf8').split(/\s+/).filter(Boolean))
  // the first line is the banner, which differs on purpose
  writeFileSync(new URL(out, golden), text.slice(text.indexOf('\n') + 1))
}
