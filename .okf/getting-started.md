---
type: Guide
title: Getting started
description: What veinwind is, how to build it and where to look first.
tags: [overview, build]
status: stable
generated: { by: claude-code/claude-opus-5-6, at: 2026-12-31T21:09:33Z }
sources:
  - { id: readme, resource: "../README.md", title: "README" }
---

# Overview

veinwind is a test project: a port of Tailwind CSS 4.3.5 to the Blood language, as one native binary. It isn't meant for production.[^readme]

# Build and test

```sh
blood test
blood build veinwind.main -o veinwind
./veinwind -i app.css -o out.css
```

`package.blood` pins compiler 0.0.28. Blood is pre-alpha, so expect to change code when you move the pin.

# Where to go next

- [Pipeline](/architecture/pipeline.md) maps the source files to the steps of a build.
- [Data tables](/architecture/data-tables.md) explains the generated `data.blood`.
- [Limitations](/reference/limitations.md) lists what is missing.
- [Move to a new Tailwind version](/playbooks/update-tailwind.md) is the main maintenance job.

[^readme]: README
