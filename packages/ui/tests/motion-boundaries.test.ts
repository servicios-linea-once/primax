import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

function imports(pkg: string) {
  const manifest = JSON.parse(
    readFileSync('../' + pkg + '/package.json', 'utf8'),
  )
  return Object.keys({
    ...manifest.dependencies,
    ...manifest.optionalDependencies,
    ...manifest.peerDependencies,
  })
}
const allowed = (deps: string[]) => deps.every((name) => name === 'vue')
test('the engine cannot depend on UI or Studio', () => {
  expect(allowed(['@primaxui/motion-studio'])).toBe(false)
  expect(allowed(imports('motion'))).toBe(true)
  expect(allowed(imports('ui'))).toBe(true)
})
