---
type: Decision
title: Generate definitions, write the engine by hand
description: Why most utility definitions are extracted from the original instead of being ported.
tags: [decision, data]
status: stable
generated: { by: claude-code/claude-opus-5-6, at: 2026-12-31T21:09:33Z }
sources:
  - { id: extract, resource: "../../tools/extract.mjs", title: "tools/extract.mjs" }
---

# Context

Tailwind defines its utilities in about 6,800 lines of TypeScript. Most follow a few patterns with different names and properties.

# Decision

A script runs those definitions once with a placeholder value and stores the output as templates.[^extract] Parsing, lookup, variants, sorting, `@apply`, fallbacks and flattening are Blood code. Utilities with real logic are ported by hand.

# Consequences

- Typing mistakes in hundreds of definitions can't happen.
- [Moving to a new version](/playbooks/update-tailwind.md) is mostly a script run.
- The extractor needs Node and a Tailwind checkout. Building and using veinwind doesn't.
- The extractor fails on purpose when a function signature or a bare value rule in the original changes.
- Templates contain the default theme's transition settings. Removing those from a theme doesn't change the templates.

[^extract]: tools/extract.mjs
