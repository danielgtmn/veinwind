const { compile, isRelevant } = require('./run.js')

/** PostCSS plugin: `plugins: { 'veinwind/postcss': {} }`. */
module.exports = ({ base } = {}) => ({
  postcssPlugin: 'veinwind',
  async Once(root, { result, postcss }) {
    const css = root.toString()
    if (!isRelevant(css)) return
    const from = result.opts.from || process.cwd() + '/input.css'
    const done = await compile(css, { from, root: base })
    for (const file of done.files) result.messages.push({ type: 'dependency', plugin: 'veinwind', file, parent: from })
    root.removeAll()
    root.append(postcss.parse(done.css, { from }))
  },
})
module.exports.postcss = true
