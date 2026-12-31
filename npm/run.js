const { spawn } = require('node:child_process')
const { existsSync } = require('node:fs')
const { join } = require('node:path')

/** Path of the binary for this machine. VEINWIND_BINARY overrides it. */
function binary() {
  const path = process.env.VEINWIND_BINARY || join(__dirname, 'bin', `veinwind-${process.platform}-${process.arch}`)
  if (!existsSync(path)) throw new Error(`veinwind has no binary for ${process.platform} ${process.arch}`)
  return path
}

/**
 * Compiles a stylesheet.
 * @param {string} css
 * @param {{ from: string, root?: string, minify?: boolean }} options `from` is the file the CSS belongs to, `root` the folder to search
 * @returns {Promise<{ css: string, files: string[] }>} the CSS and every file that went into it
 */
function compile(css, { from, root = process.cwd(), minify = false }) {
  return new Promise((resolve, reject) => {
    const args = ['--stdin-path', from, '--cwd', root, '--silent', '--list-files']
    if (minify) args.push('--minify')
    const child = spawn(binary(), args)
    const out = []
    const err = []
    child.stdout.on('data', (d) => out.push(d))
    child.stderr.on('data', (d) => err.push(d))
    child.on('error', reject)
    child.stdin.on('error', () => {}) // the exit code below says more than a closed pipe
    child.on('close', (code) => {
      const lines = Buffer.concat(err).toString().split('\n').filter(Boolean)
      if (code !== 0) return reject(new Error(lines.join('\n') || `veinwind stopped with code ${code}`))
      resolve({ css: Buffer.concat(out).toString(), files: lines.filter((l) => l.startsWith('file ')).map((l) => l.slice(5)) })
    })
    child.stdin.end(css)
  })
}

/** Whether a stylesheet uses anything veinwind handles. */
function isRelevant(css) {
  return /@(tailwind|theme|apply|utility|custom-variant|variant|source|reference)\b|@import\s+["']tailwindcss|--(alpha|spacing|theme)\(|\btheme\(/.test(css)
}

module.exports = { binary, compile, isRelevant }
