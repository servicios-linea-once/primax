import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const packages = ['packages/ui', 'packages/motion', 'packages/motion-presets']
const temp = mkdtempSync(join(tmpdir(), 'primaxui-pkgcheck-'))
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit' })

try {
  for (const pkg of packages) {
    console.log(`\n=== publint: ${pkg} ===`)
    run('pnpm', ['exec', 'publint', pkg, '--strict'])

    console.log(`=== attw: ${pkg} ===`)
    const tarball = execFileSync(
      'npm',
      [
        'pack',
        `./${pkg}`,
        '--ignore-scripts',
        '--silent',
        '--pack-destination',
        temp,
      ],
      { encoding: 'utf8' },
    ).trim()
    const attwArgs = [
      'exec',
      'attw',
      join(temp, tarball),
      '--profile',
      'esm-only',
    ]
    // Pure CSS subpaths (./style.css, ./palettes.css) intentionally have no JS/TS entrypoint.
    if (pkg === 'packages/ui') {
      attwArgs.push('--exclude-entrypoints', './style.css', './palettes.css')
    }
    run('pnpm', attwArgs)
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
