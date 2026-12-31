---
type: Playbook
title: Move to a new Tailwind version
description: Regenerate the tables and the expected output, then fix what differs.
tags: [playbook, maintenance]
status: stable
generated: { by: claude-code/claude-opus-5-6, at: 2026-12-31T21:09:33Z }
sources:
  - { id: extract, resource: "../../tools/extract.mjs", title: "tools/extract.mjs" }
  - { id: golden, resource: "../../tools/golden.mjs", title: "tools/golden.mjs" }
---

# Steps

1. Install the version in an empty folder outside the repository:
   ```sh
   npm i --ignore-scripts tailwindcss@X.Y.Z esbuild
   git clone --depth 1 --branch vX.Y.Z https://github.com/tailwindlabs/tailwindcss src
   ```
2. Generate the tables. All four arguments are required:[^extract]
   ```sh
   node tools/extract.mjs <folder>/src <folder>/node_modules/tailwindcss <folder>/node_modules/.bin/esbuild data.blood
   ```
3. Rebuild the expected output:[^golden]
   ```sh
   node tools/golden.mjs <folder>/node_modules/tailwindcss
   ```
4. Run `blood test`. A failure now means the original changed something that is code here.
5. Update the version in the README and in this bundle.

# When something fails

- `signature changed` or `unknown bare value rule`: the extractor no longer understands the source. Fix it before anything else.
- A new utility with its own logic needs a branch in `Design.special` and an entry in `SPECIAL`.
- Compare `variants.ts`, `ast.ts` and `compile.ts` between the two versions. Those are ported by hand, see [Pipeline](/architecture/pipeline.md).

[^extract]: tools/extract.mjs
[^golden]: tools/golden.mjs
