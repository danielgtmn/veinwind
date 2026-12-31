import run from './run.js'

const { compile, isRelevant } = run
const isStyle = (id) => /\.css$/.test(id.split('?')[0]) || /[?&]lang\.css$/.test(id)

/** Vite plugin, used like the one from Tailwind: `plugins: [veinwind()]`. */
export default function veinwind() {
  let root = process.cwd()
  let server
  const sheets = new Set()
  return {
    name: 'veinwind',
    enforce: 'pre',
    configResolved(config) {
      root = config.root
    },
    configureServer(s) {
      server = s
      // a new file can bring new classes, but nothing imports it yet
      s.watcher.on('add', (file) => {
        if (/[\\/](node_modules|\.git)[\\/]/.test(file) || file.startsWith(s.config.cacheDir)) return
        for (const id of sheets) {
          const mod = server.moduleGraph.getModuleById(id)
          if (mod) server.reloadModule(mod)
        }
      })
    },
    async transform(css, id) {
      if (!isStyle(id) || !isRelevant(css)) return
      const result = await compile(css, { from: id.split('?')[0], root })
      sheets.add(id)
      for (const file of result.files) this.addWatchFile(file)
      return { code: result.css, map: { mappings: '' } }
    },
  }
}
