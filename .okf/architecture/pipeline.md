---
type: Architecture
title: Build pipeline
description: The path from a stylesheet and source files to finished CSS, file by file.
tags: [architecture, compiler]
status: stable
generated: { by: claude-code/claude-opus-5-6, at: 2026-12-31T21:17:32Z }
sources:
  - { id: sheet, resource: "../../sheet.blood", title: "sheet.blood" }
  - { id: compile, resource: "../../compile.blood", title: "compile.blood" }
  - { id: optimize, resource: "../../optimize.blood", title: "optimize.blood" }
---

# Steps

| Step | File | What happens |
|---|---|---|
| Command line | `main.blood` | Options, file search, `--watch` by polling every 250 ms |
| Read stylesheet | `sheet.blood` | Inlines imports, collects `@theme`, `@utility`, `@custom-variant`, `@source`[^sheet] |
| Find names | `scan.blood` | Collects anything that could be a class. Unknown names are dropped later |
| Parse a class | `candidate.blood` | Splits variants, utility, value, modifier and `!` |
| Look up | `design.blood`, `theme.blood` | Finds the utility and resolves theme values to `var(--…)` |
| Declarations | `utilities.blood` | Fills templates, handles the special cases |
| Own utilities with a value | `functional.blood` | `@utility name-*` with `--value()` and `--modifier()` |
| Old theme paths | `legacy.blood` | `theme(colors.red.500)` and the values of version 3 |
| Wrap | `variants.blood` | Applies variants and defines their order |
| Sort | `compile.blood` | Variants first, then property order, declaration count, name[^compile] |
| Finish | `optimize.blood` | Drops unused theme variables, adds `color-mix()` and `@property` fallbacks, flattens nesting[^optimize] |
| Print | `css.blood` | Readable or minified output |

`text.blood`, `value.blood` and `selector.blood` are helpers for strings, CSS values and selectors.

# Things that are easy to break

- A string slice in Blood is a view. Use `cut()` to keep one.
- `functions` runs per class. If a theme value is missing there, the class is dropped. In a stylesheet the same problem is an error.
- Theme variables keep their insertion order, which decides the output order. That's why `Theme.values` is an `OrderedMap`.

The folder that is searched is the current one or `--cwd`, not the folder of the stylesheet. Imports start from the stylesheet's folder.

The [npm package](/architecture/npm-package.md) wraps the binary. The utility and variant definitions come from the [data tables](/architecture/data-tables.md).

[^sheet]: sheet.blood
[^compile]: compile.blood
[^optimize]: optimize.blood
