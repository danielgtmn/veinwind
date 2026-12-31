<p align="center"><img src="assets/logo.svg" alt="" width="140"></p>
<h1 align="center">veinwind</h1>
<p align="center">Tailwind CSS 4.3.5 as one native binary, written in <a href="https://github.com/anomalyco/blood">Blood</a>.</p>

> [!NOTE]
> This is just a test project. It was built on New Year's Eve 2026 to see how far a very young language gets with something real. You can use it, but please not in production, and don't expect support or a roadmap. If you want Tailwind, use [the real one](https://tailwindcss.com).

By the way, this has nothing to do with Tailwind Labs. They didn't make it and don't endorse it.

## Install

```sh
npm install -D https://github.com/danielgtmn/veinwind/releases/latest/download/veinwind.tgz
```

The package contains binaries for macOS and Linux, on ARM and x64. Windows works through WSL only. Without Node, take a binary from the [releases](https://github.com/danielgtmn/veinwind/releases/latest) and make it executable.

Your stylesheet is the same as with Tailwind, and you don't need to install `tailwindcss`:

```css
@import "tailwindcss";
```

### Vite

```js
// vite.config.js
import { defineConfig } from 'vite'
import veinwind from 'veinwind/vite'

export default defineConfig({ plugins: [veinwind()] })
```

### PostCSS (Next.js and others)

```js
// postcss.config.mjs
export default { plugins: { 'veinwind/postcss': {} } }
```

### Command line

```sh
npx veinwind -i app.css -o out.css --watch
npx veinwind -i app.css -o out.css --minify
```

Like the original, it searches the current folder for class names. `--cwd` picks another one.

## What works

All built-in utilities and variants, arbitrary values, `@theme`, `@apply`, `@utility` (also `name-*` with `--value()` and `--modifier()`), `@custom-variant`, `@variant`, `@source`, `@reference`, `@import` of files and npm packages, `--alpha()`, `--spacing()`, `--theme()`, and old paths such as `theme(colors.red.500)`.

The unminified output is compared with the original byte for byte, apart from the banner line. `blood test` runs a sample of that.

## What doesn't

- `@plugin` and `@config` stop with an error, because they run JavaScript. That includes `@tailwindcss/typography`
- `--minify` only removes whitespace. The original also shortens values and adds vendor prefixes. Vite does its own minifying, so builds there are fine
- `@scope` in variants isn't treated specially
- No source maps
- `.gitignore` support covers plain names and `*.ext`, no paths

## Build it yourself

You need [Blood](https://blood-lang.org) 0.0.28.

```sh
blood test
blood build veinwind.main -o veinwind
```

`data.blood` is generated: `tools/extract.mjs` runs the original's definitions once and records their output as templates. Parsing, variants, sorting, `@apply`, fallbacks and flattening are Blood code.

Notes on the architecture, the decisions behind it and how to move to a new Tailwind version are in [.okf](.okf/index.md), in the [Open Knowledge Format](https://github.com/GoogleCloudPlatform/knowledge-catalog/tree/main/okf). Blood itself is pre-alpha, so a new compiler version may well break this.

## License

[MIT](LICENSE). veinwind is a port of [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) and contains parts of it, so the copyright notice of Tailwind Labs stays in place.
