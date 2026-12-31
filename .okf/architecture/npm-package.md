---
type: Architecture
title: npm package
description: How the package in npm/ wraps the binary for the command line, Vite and PostCSS.
tags: [npm, vite, postcss]
status: stable
generated: { by: claude-code/claude-opus-5-6, at: 2026-12-31T21:17:32Z }
sources:
  - { id: run, resource: "../../npm/run.js", title: "npm/run.js" }
  - { id: vite, resource: "../../npm/vite.mjs", title: "npm/vite.mjs" }
---

# Overview

The package contains the binaries of all platforms, about 1.3 MB each. There is no install script and no download, so it also works with `--ignore-scripts`.

`run.js` starts the binary once per stylesheet. It passes the CSS through standard input with `--stdin-path` and reads the used files from `--list-files`.[^run]

# Vite

The plugin registers every searched file with `addWatchFile`, so an edit updates the CSS. New files aren't known yet, the plugin reloads the stylesheets when one appears.[^vite]

# Releases

A tag `vX.Y.Z` builds, tests and publishes a GitHub release with `veinwind.tgz`, the single binaries and checksums. The tag has to match `npm/package.json`. Publishing to npm is a manual step: download `veinwind.tgz` from the release and run `npm publish veinwind.tgz`.

[^run]: npm/run.js
[^vite]: npm/vite.mjs
