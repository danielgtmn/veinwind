---
type: Reference
title: Limitations
description: What veinwind can't do compared with Tailwind CSS 4.3.5.
tags: [reference, scope]
status: stable
generated: { by: claude-code/claude-opus-5-6, at: 2026-12-31T21:09:33Z }
sources:
  - { id: readme, resource: "../../README.md", title: "README" }
  - { id: sheet, resource: "../../sheet.blood", title: "sheet.blood" }
  - { id: main, resource: "../../main.blood", title: "main.blood" }
---

# Missing features

| Feature | What happens |
|---|---|
| `@plugin`, `@config` | Error, they need JavaScript[^sheet] |
| `@utility name-*` with `--value()` | Error[^sheet] |
| `theme(colors.red.500)` with dots | Error in a stylesheet. In a class name the class is dropped |
| `@scope` in variants | Handled like any other at-rule[^readme] |
| Minify | Removes whitespace only[^readme] |
| Source maps | Not available |

# File search

- `.gitignore` support covers plain names and `*.ext`. Patterns with a path are ignored.[^main]
- Template languages get little special treatment. Svelte's `class:` and the dots in Pug, Haml and Slim are handled in `scan.blood`.
- Pasted code can contain names the original rejects, for example `bg-(--my#color)`.

# Platforms

Only macOS on Apple Silicon has been tried.

[^readme]: README
[^sheet]: sheet.blood
[^main]: main.blood
