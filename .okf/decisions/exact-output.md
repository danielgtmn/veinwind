---
type: Decision
title: Match the original byte for byte
description: The output has to equal Tailwind's unminified output, quirks included.
tags: [decision, testing]
status: stable
generated: { by: claude-code/claude-opus-5-6, at: 2026-12-31T21:09:33Z }
sources:
  - { id: tests, resource: "../../veinwind_tests.blood", title: "veinwind_tests.blood" }
---

# Decision

The unminified output equals that of `tailwindcss` 4.3.5, apart from the banner in the first line. `blood test` checks this against stored output.[^tests]

# Why

An exact comparison needs no judgement and finds small mistakes. It also means quirks are copied. One example: with a theme prefix, the `color-mix()` fallback stays a variable, although it could be resolved.

# Exceptions

- The banner names veinwind.
- `--minify` only removes whitespace. It was compared with Lightning CSS for equal meaning, not equal text.

# State on 2026-12-31

No differences in 67,967 listed classes and modifiers, 7,352 variant combinations, 24,273 value combinations and two custom stylesheets. The repository keeps a sample of those, the full lists were not stored.

[^tests]: veinwind_tests.blood
