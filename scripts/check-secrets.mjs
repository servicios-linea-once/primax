import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync } from 'node:fs'

const patterns = [
  ['private key header', /^-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----$/m],
  ['AWS access key ID', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  [
    'GitHub token',
    /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/,
  ],
  ['npm token', /\bnpm_[A-Za-z0-9]{30,}\b/],
  ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/],
  ['Stripe secret key', /\b(?:sk|rk)_live_[A-Za-z0-9]{20,}\b/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  [
    'JWT token',
    /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
  ],
]

const blockedFiles = /(?:^|\/)\.env(?:\.(?!example$|sample$|template$).+)?$/i

function git(args, options = {}) {
  return execFileSync('git', args, { maxBuffer: 32 * 1024 * 1024, ...options })
}

let findings = 0
let scanned = 0
function scan(bytes, location) {
  if (bytes.includes(0)) return
  scanned++
  const source = bytes.toString('utf8').replaceAll('\r\n', '\n')
  for (const [label, pattern] of patterns) {
    const match = pattern.exec(source)
    if (!match) continue
    const line = source.slice(0, match.index).split('\n').length
    console.error(`${location}:${line} [${label}]`)
    findings++
  }
}

if (process.argv.includes('--history')) {
  const paths = new Map(
    git(['-c', 'core.quotePath=false', 'rev-list', '--objects', '--all'], {
      encoding: 'utf8',
    })
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => {
        const split = line.indexOf(' ')
        return split < 0
          ? [line, '']
          : [line.slice(0, split), line.slice(split + 1)]
      }),
  )
  const input = `${[...paths.keys()].join('\n')}\n`
  const objects = git(['cat-file', '--batch'], { input })
  let offset = 0
  while (offset < objects.length) {
    const headerEnd = objects.indexOf(10, offset)
    if (headerEnd < 0) throw Error('Incomplete Git object header')
    const [id, kind, count] = objects
      .toString('ascii', offset, headerEnd)
      .split(' ')
    const size = Number(count)
    if (
      !Number.isSafeInteger(size) ||
      size < 0 ||
      headerEnd + 1 + size >= objects.length
    ) {
      throw Error('Invalid Git object length')
    }
    if (kind === 'blob') {
      scan(
        objects.subarray(headerEnd + 1, headerEnd + 1 + size),
        `${paths.get(id) || 'blob'}@${id.slice(0, 12)}`,
      )
    }
    offset = headerEnd + size + 2
  }
} else {
  const paths = new Set(
    git(['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      encoding: 'utf8',
    })
      .split('\0')
      .filter(Boolean),
  )
  for (const file of paths) {
    if (blockedFiles.test(file)) {
      console.error(`${file}:1 [env file]`)
      findings++
    }
    const metadata = lstatSync(file, { throwIfNoEntry: false })
    if (metadata?.isFile()) scan(readFileSync(file), file)
  }
}
console.log(`Secret scan: ${scanned} text objects, ${findings} findings`)
if (findings > 0) process.exitCode = 1
