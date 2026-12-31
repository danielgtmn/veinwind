// Generates data.blood from a checkout of tailwindcss.
// Usage: node tools/extract.mjs <tailwindcss checkout> <installed tailwindcss npm package> <esbuild binary> <out file>
// The stylesheets come from the npm package, which formats them differently from the repository.
// Records what each utility and variant of the original produces for a placeholder value.
import { readFileSync, writeFileSync, mkdtempSync, cpSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const [checkout, npm, esbuild, out] = process.argv.slice(2)
const pkg = join(checkout, 'packages/tailwindcss')
// one source file imports itself through a path that names the package folder
const dir = join(mkdtempSync(join(tmpdir(), 'veinwind-')), 'tailwindcss')
cpSync(join(pkg, 'src'), join(dir, 'src'), { recursive: true })
cpSync(join(pkg, 'package.json'), join(dir, 'package.json'))
let src = readFileSync(join(dir, 'src/utilities.ts'), 'utf8')
const inject = (sig, code) => {
  if (!src.includes(sig)) throw new Error('signature changed: ' + sig)
  src = src.replace(sig, sig + '\n' + code)
}
inject('function functionalUtility(classRoot: string, desc: UtilityDescription) {', "(globalThis as any).REC.push({ t: 'F', name: classRoot, desc });")
inject('function colorUtility(classRoot: string, desc: ColorUtilityDescription) {', "(globalThis as any).REC.push({ t: 'C', name: classRoot, desc });")
writeFileSync(join(dir, 'src/utilities.ts'), src)
writeFileSync(join(dir, 'src/entry.ts'), "export * from './index'; export { default as order } from './property-order'")
execFileSync(esbuild, [join(dir, 'src/entry.ts'), '--bundle', '--format=esm', '--platform=node', `--outfile=${dir}/o.mjs`, '--log-level=error', '--external:@tailwindcss/*', '--alias:@jridgewell/remapping=node:path'])
globalThis.REC = []
const { __unstable__loadDesignSystem: load, order } = await import(dir + '/o.mjs')
const themeCss = readFileSync(join(npm, 'theme.css'), 'utf8')
const ds = await load(themeCss + '\n@tailwind utilities;')

const V = '~'
const ser = (n) => {
  if (n.kind === 'declaration') return n.value === undefined ? '' : `${n.property}:${n.value}\``
  if (n.kind === 'at-root') return `@at-root^${n.nodes.map(ser).join('')}|`
  if (n.kind === 'rule') return `${n.selector}^${n.nodes.map(ser).join('')}|`
  if (n.kind === 'context') return n.nodes.map(ser).join('')
  return `${n.name}${n.params ? ' ' + n.params : ''}^${n.nodes.map(ser).join('')}|`
}
const all = (ns) => (ns ? ns.map(ser).join('') : '')
const named = (value, fraction = null) => ({ kind: 'named', value, fraction })
const BARE = {
  '["0","1","4",null,null,"75",null,null,""]': 'i',
  '["0%","1%","4%",null,null,"75%",null,null,""]': 'i%',
  '["0deg","1deg","4deg",null,null,"75deg",null,null,""]': 'ideg',
  '["0px","1px","4px",null,null,"75px",null,null,""]': 'ipx',
  '["0ms","1ms","4ms",null,null,"75ms",null,null,""]': 'ims',
  '["0%","1%","4%","1.5%",null,"75%",null,null,""]': 'q%',
  '["--spacing(0)","--spacing(1)","--spacing(4)","--spacing(1.5)",null,"--spacing(75)",null,null,""]': 's',
  '["--spacing(-0)","--spacing(-1)","--spacing(-4)","--spacing(-1.5)",null,"--spacing(-75)",null,null,""]': 's-',
  '[null,"repeat(1, minmax(0, 1fr))","repeat(4, minmax(0, 1fr))",null,null,"repeat(75, minmax(0, 1fr))",null,null,""]': 'r',
  '["0deg","1deg","calc(1deg * 4)",null,null,"calc(1deg * 75)",null,null,""]': 'm',
  '["0deg","-1deg","calc(1deg * -4)",null,null,"calc(1deg * -75)",null,null,""]': 'm-',
  '[null,null,null,null,null,null,"75%",null,""]': 't',
  '[null,null,null,null,null,null,null,null,"R"]': 'a',
}
const bare = (f) => {
  if (!f) return ''
  const got = ['0', '1', '4', '1.5', '1.3', '75', '75%', '300%'].map((v) => f(named(v)))
  const key = JSON.stringify([...got, f(named('3', '3/2')) === '3/2' ? 'R' : ''])
  if (!BARE[key]) throw new Error('unknown bare value rule ' + key)
  return BARE[key]
}
const lines = []
for (const { t, name, desc } of REC) {
  const flags = (desc.supportsNegative ? 'n' : '') + (desc.supportsFractions ? 'f' : '') + (desc.defaultValue !== undefined ? 'd' : '')
  lines.push([t, name, flags, (desc.themeKeys ?? []).join(','), bare(desc.handleBareValue), bare(desc.handleNegativeBareValue), desc.defaultValue ?? '', all(desc.handle(V, null))])
  for (const [k, v] of Object.entries(desc.staticValues ?? {})) lines.push(['V', `${name} ${k}`, all(v)])
}
for (const [name, fns] of ds.utilities.utilities.entries())
  for (const f of fns) if (f.kind === 'static' && name !== 'container') lines.push(['S', name, all(f.compileFn({}))])

const typed = (name, type) => all(ds.utilities.get(name).find((f) => f.kind === 'functional').compileFn({ kind: 'functional', root: name, value: { kind: 'arbitrary', value: V, dataType: type }, modifier: null }))
// name, order of type guesses, types that mean "size", color keys, size keys, bare rule, which is looked up first, default
const dual = (name, guess, size, colors, sizes, rule, first, def) =>
  lines.push(['D', name, guess, size, colors, sizes, rule, first, def, typed(name, 'color'), typed(name, 'length')])
for (const s of ['', '-x', '-y', '-s', '-e', '-bs', '-be', '-t', '-r', '-b', '-l'])
  dual('border' + s, 'color,line-width,length', 'line-width,length', '--border-color,--color', '--border-width', 'ipx', 'c', '--default-border-width')
for (const s of ['from', 'via', 'to'])
  dual(s, 'color,length,percentage', 'length,percentage', '--background-color,--color', '--gradient-color-stop-positions', 'p', 'c', '')
for (const s of ['x', 'y', 't', 'r', 'b', 'l', 'linear', 'radial', 'conic'])
  for (const e of ['from', 'to']) dual(`mask-${s}-${e}`, 'length,percentage,color', '*', '--background-color,--color', '', 'k', 'c', '')
dual('outline', 'color,length,number,percentage', 'length,number,percentage', '--outline-color,--color', '--outline-width', 'ipx', 'c', '--default-outline-width')
dual('decoration', 'color,length,percentage', 'length,percentage', '--text-decoration-color,--color', '--text-decoration-thickness', 'ipx', 's', '')
dual('ring', 'color,length', 'length', '--ring-color,--color', '--ring-width', 'ipx', 'c', '--default-ring-width')
dual('inset-ring', 'color,length', 'length', '--ring-color,--color', '--ring-width', 'ipx', 'c', '1px')
dual('ring-offset', 'color,length', 'length', '--ring-offset-color,--color', '--ring-offset-width', 'ipx', 's', '')
dual('stroke', 'color,number,length,percentage', 'number,length,percentage', '--stroke,--color', '--stroke-width', 'i', 'c', '')
lines.push(['C', 'fill', '', '--fill,--color', '', '', '', typed('fill', 'color')])
// shadows: name, property that takes the shadow, color keys, color template, size template
for (const [name, prop, keys] of [['shadow', '--tw-shadow', '--box-shadow-color,--color'], ['inset-shadow', '--tw-inset-shadow', '--box-shadow-color,--color'], ['text-shadow', 'text-shadow', '--text-shadow-color,--color'], ['drop-shadow', '--tw-drop-shadow-size', '--drop-shadow-color,--color']])
  lines.push(['H', name, prop, keys, typed(name, 'color'), typed(name, 'x')])
const fn = (name, value) => all(ds.utilities.get(name).find((f) => f.kind === 'functional').compileFn({ kind: 'functional', root: name, value, modifier: null }))
lines.push(['X', 'scale', fn('scale', named('7')).replaceAll('7%', V)])
lines.push(['X', 'transform', typed('transform', null)], ['X', 'transform-default', fn('transform', null)])
lines.push(['X', 'filter-default', fn('filter', null)], ['X', 'backdrop-filter-default', fn('backdrop-filter', null)])
lines.push(['X', 'duration', typed('duration', null)], ['X', 'font-weight', typed('font', 'number')])

const slot = { kind: 'at-rule', name: '@slot', params: '', nodes: [] }
const variants = []
for (const [name, v] of ds.variants.variants) {
  if (/^(sm|md|lg|xl|2xl)$/.test(name)) continue
  let tpl = ''
  if (v.kind === 'static') {
    const r = { kind: 'rule', selector: '&', nodes: [slot] }
    v.applyFn(r, { kind: 'static', root: name })
    tpl = all(r.nodes)
  }
  variants.push([name, v.kind[0], v.order, v.compounds, v.compoundsWith, tpl])
}
const colors = [...readFileSync(join(pkg, 'src/utils/is-color.ts'), 'utf8').split('new Set([')[1].split('])')[0].matchAll(/'([a-z]+)'/g)].map((m) => m[1])
const raw = (s) => {
  if (s.includes('"###')) throw new Error('raw string delimiter in data')
  return `r###"${s}"###`
}
const tab = (rows) => rows.map((r) => { const s = r.join('\t'); if (s.includes('\n')) throw new Error('newline in ' + s); return s }).join('\n')
// values of the old config that have no theme variable
writeFileSync(join(dir, 'src/legacy-entry.ts'), "export { default } from './compat/default-theme'")
execFileSync(esbuild, [join(dir, 'src/legacy-entry.ts'), '--bundle', '--format=esm', '--platform=node', `--outfile=${dir}/legacy.mjs`, '--log-level=error'])
const legacy = []
const flat = (path, v) => {
  if (typeof v === 'function') { try { v = v({ theme: () => ({}), colors: {}, breakpoints: () => ({}) }) } catch { return } }
  if (Array.isArray(v)) v = v.every((x) => typeof x === 'string') && !path.startsWith('dropShadow.') ? v.join(', ') : v[0]
  if (typeof v === 'string' || typeof v === 'number') { if (!String(v).includes('\n')) legacy.push([path, v]) }
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) flat(`${path}.${k}`, x)
}
for (const [k, v] of Object.entries((await import(dir + '/legacy.mjs')).default)) if (k !== 'colors' && k !== 'keyframes') flat(k, v)
const fixture = (name) => readFileSync(join(checkout, 'crates/oxide/src/scanner/fixtures', name), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).join(' ')
const version = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).version
writeFileSync(out, `/// Generated by tools/extract.mjs from tailwindcss v${version} (MIT, Copyright (c) Tailwind Labs, Inc.). Do not edit.
namespace veinwind

pub const TW_VERSION: str = "${version}"
pub const UTILITIES: str = ${raw(tab(lines))}
pub const VARIANTS: str = ${raw(tab(variants))}
pub const PROPERTY_ORDER: str = ${raw(order.join(' '))}
pub const LEGACY_THEME: str = ${raw(tab(legacy))}
pub const COLOR_NAMES: str = ${raw(colors.join(' '))}
pub const SKIPPED_EXTENSIONS: str = ${raw(fixture('binary-extensions.txt') + ' ' + fixture('ignored-extensions.txt'))}
pub const SKIPPED_FOLDERS: str = ${raw(fixture('ignored-content-dirs.txt'))}
pub const SKIPPED_FILES: str = ${raw(fixture('ignored-files.txt'))}
pub const THEME_CSS: str = ${raw(themeCss)}
pub const INDEX_CSS: str = ${raw(readFileSync(join(npm, 'index.css'), 'utf8'))}
pub const PREFLIGHT_CSS: str = ${raw(readFileSync(join(npm, 'preflight.css'), 'utf8'))}
`)
console.log(lines.length, 'utility rows,', variants.length, 'variants')
