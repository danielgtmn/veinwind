# veinwind

Tailwind CSS 4.3.5 as one native binary without Node, written in [Blood](https://github.com/anomalyco/blood). Veins carry blood, and leaves have them too.

> [!NOTE]
> This is just a test project. It was built on New Year's Eve 2026 to see how far a very young language gets with something real. Don't use it in production, and don't expect support, releases or a roadmap. If you want Tailwind, use [the real one](https://tailwindcss.com).

By the way, this has nothing to do with Tailwind Labs. They didn't make it and don't endorse it.

```sh
blood build veinwind.main -o veinwind
./veinwind -i app.css -o out.css            # searches the folder of app.css
./veinwind -i app.css -o out.css --watch
./veinwind -o out.css --minify src index.html
```

## What works

All built-in utilities and variants, arbitrary values, `@theme` (with `inline`, `static`, `reference`, `prefix()`), `@apply`, `@utility`, `@custom-variant`, `@variant`, `@source`, `@import`, `@reference`, `--alpha()`, `--spacing()`, `--theme()`.

## What doesn't

- JavaScript: `@plugin` and `@config` stop with an error
- `@utility name-*` with `--value()` stops with an error
- `theme(colors.red.500)` with dots. `theme(--color-red-500)` works
- `@scope` in variants isn't treated specially
- `--minify` only removes whitespace, the original also rewrites values and adds vendor prefixes
- `.gitignore`: plain names and `*.ext` only, no paths

## How it's made

`data.blood` is generated: `tools/extract.mjs` runs the original's definitions once and records their output as templates. Parsing, lookup, variants, sorting, `@apply`, fallbacks and flattening are Blood code.

`tests/golden` holds output of the original. `blood test` compares against it byte for byte, apart from the banner line.

Notes on the architecture, the decisions behind it and how to move to a new Tailwind version are in [.okf](.okf/index.md), in the [Open Knowledge Format](https://github.com/GoogleCloudPlatform/knowledge-catalog/tree/main/okf).

Blood itself is pre-alpha, so a new compiler version may well break this.

## License

[MIT](LICENSE). veinwind is a port of [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) and contains parts of it, so the copyright notice of Tailwind Labs stays in place.
