import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = process.argv[2] ?? '.'
const appDist = join(root, 'apps/playground/dist')
const html = readFileSync(join(appDist, 'index.html'), 'utf8')
const entry = html.match(/src="(?:\.\/|\/)assets\/([^"/]+\.js)"/)?.[1]
if (!entry) throw Error('No se encontró la entrada JavaScript del playground')

const assets = join(appDist, 'assets')
const chunks = readdirSync(assets)
  .filter(file => file.endsWith('.js') && file !== entry)
  .map(file => readFileSync(join(assets, file)))

const entries = [
  ['UI JavaScript', [readFileSync(join(root, 'packages/ui/dist/index.js'))], 40 * 1024],
  ['UI CSS', [readFileSync(join(root, 'packages/ui/dist/style.css'))], 12 * 1024],
  ['Playground entry', [readFileSync(join(assets, entry))], 112 * 1024],
  ['Playground chunks', chunks, 8 * 1024],
]

for (const [name, files, limit] of entries) {
  const bytes = files.reduce((total, file) => total + file.length, 0)
  const compressed = files.reduce((total, file) => total + gzipSync(file).length, 0)
  console.log(`${name}: ${bytes} B / ${limit} B (gzip ${compressed} B)`)
  if (bytes > limit) process.exitCode = 1
}
