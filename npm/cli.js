#!/usr/bin/env node
const { spawn } = require('node:child_process')
const { binary } = require('./run.js')

let path
try {
  path = binary()
} catch (e) {
  console.error(e.message)
  process.exit(1)
}
const child = spawn(path, process.argv.slice(2), { stdio: 'inherit' })
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => child.kill(s))
child.on('error', (e) => {
  console.error(e.message)
  process.exit(1)
})
child.on('exit', (code, signal) => process.exit(signal ? 1 : code))
