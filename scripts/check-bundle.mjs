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
  .filter((file) => file.endsWith('.js') && file !== entry)
  .map((file) => readFileSync(join(assets, file)))

// [label, files, rawLimitBytes, gzipLimitBytes]
const entries = [
  [
    'UI JavaScript',
    [readFileSync(join(root, 'packages/ui/dist/index.js'))],
    48 * 1024,
    14 * 1024,
  ],
  [
    'UI headless',
    [readFileSync(join(root, 'packages/ui/dist/headless.js'))],
    8 * 1024,
    3 * 1024,
  ],
  [
    'UI CSS',
    [readFileSync(join(root, 'packages/ui/dist/style.css'))],
    16 * 1024,
    4 * 1024,
  ],
  [
    'Playground entry',
    [readFileSync(join(assets, entry))],
    116 * 1024,
    44 * 1024,
  ],
  ['Playground chunks', chunks, 8 * 1024, 4 * 1024],
]

for (const [name, files, rawLimit, gzipLimit] of entries) {
  const bytes = files.reduce((total, file) => total + file.length, 0)
  const compressed = files.reduce(
    (total, file) => total + gzipSync(file).length,
    0,
  )
  const ok = bytes <= rawLimit && compressed <= gzipLimit
  console.log(
    `${name}: ${bytes} B / ${rawLimit} B raw | ${compressed} B / ${gzipLimit} B gzip${ok ? '' : ' [EXCEEDED]'}`,
  )
  if (!ok) process.exitCode = 1
}
