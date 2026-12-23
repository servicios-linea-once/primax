import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

function collectEntryChunks(entryPath, seen = new Set()) {
  const full = resolve(entryPath)
  if (seen.has(full)) return []
  seen.add(full)
  const buf = readFileSync(full)
  const code = buf.toString('utf8')
  const files = [buf]
  for (const match of code.matchAll(
    /(?:import|export)\s+(?:[^'"]*\s+from\s+)?['"](\.[^'"]+\.js)['"]/g,
  )) {
    const dep = resolve(dirname(full), match[1])
    files.push(...collectEntryChunks(dep, seen))
  }
  return files
}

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
    collectEntryChunks(join(root, 'packages/ui/dist/index.js')),
    48 * 1024,
    14 * 1024,
  ],
  [
    'UI headless',
    collectEntryChunks(join(root, 'packages/ui/dist/headless.js')),
    8 * 1024,
    3 * 1024,
  ],
  [
    'UI focus',
    collectEntryChunks(join(root, 'packages/ui/dist/focus.js')),
    18 * 1024,
    6 * 1024,
  ],
  [
    'UI layers',
    collectEntryChunks(join(root, 'packages/ui/dist/layers.js')),
    18 * 1024,
    6 * 1024,
  ],
  [
    'UI state',
    collectEntryChunks(join(root, 'packages/ui/dist/state.js')),
    14 * 1024,
    4 * 1024,
  ],
  [
    'UI a11y',
    collectEntryChunks(join(root, 'packages/ui/dist/a11y.js')),
    12 * 1024,
    4 * 1024,
  ],
  [
    'UI events',
    collectEntryChunks(join(root, 'packages/ui/dist/events.js')),
    16 * 1024,
    5 * 1024,
  ],
  [
    'UI interactions',
    collectEntryChunks(join(root, 'packages/ui/dist/interactions.js')),
    16 * 1024,
    5 * 1024,
  ],
  [
    'UI engine',
    collectEntryChunks(join(root, 'packages/ui/dist/engine.js')),
    16 * 1024,
    5 * 1024,
  ],
  [
    'UI core',
    collectEntryChunks(join(root, 'packages/ui/dist/core.js')),
    16 * 1024,
    5 * 1024,
  ],
  [
    'UI data',
    collectEntryChunks(join(root, 'packages/ui/dist/data.js')),
    2 * 1024,
    1024,
  ],
  [
    'UI utils',
    collectEntryChunks(join(root, 'packages/ui/dist/utils.js')),
    16 * 1024,
    5 * 1024,
  ],
  [
    'UI runtime',
    collectEntryChunks(join(root, 'packages/ui/dist/runtime.js')),
    16 * 1024,
    5 * 1024,
  ],
  [
    'UI icons',
    collectEntryChunks(join(root, 'packages/ui/dist/icons.js')),
    48 * 1024,
    14 * 1024,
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
