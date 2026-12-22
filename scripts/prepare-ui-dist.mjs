import {
  copyFileSync,
  existsSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distDir = join(root, 'packages/ui/dist')
copyFileSync(
  join(root, 'packages/ui/src/palettes.css'),
  join(distDir, 'palettes.css'),
)

// Ensure emitted .d.ts files resolve cleanly under both Bundler and NodeNext/Node16 ESM.
function rewriteSpecifier(filePath, specifier) {
  if (/\.(?:[cm]?js|json)$/.test(specifier)) return specifier
  const dtsTarget = resolve(dirname(filePath), specifier + '.d.ts')
  if (existsSync(dtsTarget)) return specifier + '.js'
  const indexTarget = resolve(dirname(filePath), specifier, 'index.d.ts')
  if (existsSync(indexTarget)) return specifier.replace(/\/$/, '') + '/index.js'
  return specifier
}

function fixDts(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const filePath = join(dir, entry.name)
    if (entry.isDirectory()) {
      fixDts(filePath)
      continue
    }
    if (!entry.name.endsWith('.d.ts')) continue
    let text = readFileSync(filePath, 'utf8')
    // Side-effect CSS imports break TypeScript resolution in emitted declaration files.
    text = text.replace(/^import\s+['"][^'"]+\.css['"];\r?\n?/gm, '')
    text = text.replace(
      /((?:from\s+|import\s*\()['"])(\.[^'"]+)(['"])/g,
      (_, prefix, specifier, suffix) =>
        `${prefix}${rewriteSpecifier(filePath, specifier)}${suffix}`,
    )
    writeFileSync(filePath, text, 'utf8')
  }
}

fixDts(distDir)
