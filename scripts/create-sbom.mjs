import { readFileSync, writeFileSync } from 'node:fs'

const [treePath, outputPath] = process.argv.slice(2)
if (!treePath || !outputPath)
  throw Error(
    'Usage: node scripts/create-sbom.mjs <pnpm-tree.json> <sbom.json>',
  )
const readJson = (path) =>
  JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
const projects = readJson(treePath)
const inventory = readJson(
  'primaxui-planning/DEPENDENCY_LICENSES.json',
).packages
const rootRef = 'workspace:primaxui'
const npmRef = (name, version) =>
  `pkg:npm/${name.replace('@', '%40')}@${version}`
const workspaces = new Map(
  projects.map((project) => [project.name, 'workspace:' + project.name]),
)
const components = new Map()
for (const { name, version, license, use } of inventory) {
  const ref = npmRef(name, version)
  const component = {
    type: 'library',
    'bom-ref': ref,
    name,
    version,
    purl: ref,
  }
  if (license)
    component.licenses = [
      {
        license: { name: typeof license === 'string' ? license : license.type },
      },
    ]
  component.properties = [{ name: 'primaxui:usage-review', value: use }]
  components.set(ref, component)
}
for (const project of projects) {
  if (project.name === 'primaxui') continue
  const component = {
    type: project.name === '@primaxui/playground' ? 'application' : 'library',
    'bom-ref': workspaces.get(project.name),
    name: project.name,
  }
  if (project.version) component.version = project.version
  components.set(component['bom-ref'], component)
}

const edges = new Map([
  [rootRef, new Set([...workspaces.values()].filter((ref) => ref !== rootRef))],
])
function visit(ref, node) {
  const children = edges.get(ref) ?? new Set()
  edges.set(ref, children)
  for (const section of [
    'dependencies',
    'devDependencies',
    'optionalDependencies',
  ]) {
    for (const [name, dependency] of Object.entries(node[section] ?? {})) {
      const actual = dependency.from ?? name
      const target = dependency.version.startsWith('link:')
        ? workspaces.get(actual)
        : npmRef(actual, dependency.version)
      if (target === ref) continue
      if (!components.has(target))
        throw Error('Dependency missing from inventory: ' + actual)
      children.add(target)
      visit(target, dependency)
    }
  }
}
for (const project of projects) visit(workspaces.get(project.name), project)

const bom = {
  bomFormat: 'CycloneDX',
  specVersion: '1.6',
  version: 1,
  metadata: {
    component: { type: 'application', 'bom-ref': rootRef, name: 'PrimaxUI' },
    properties: [
      {
        name: 'primaxui:scope',
        value:
          'Workspace resolved and locked dependencies, including development and conditional packages',
      },
      {
        name: 'primaxui:evidence',
        value:
          'Lockfile inventory and pnpm list tree. Edges share package/version across peer contexts. License declarations may be unverified.',
      },
    ],
  },
  components: [...components.values()].sort((a, b) =>
    a['bom-ref'].localeCompare(b['bom-ref'], 'en'),
  ),
  dependencies: [...edges.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'en'))
    .map(([ref, children]) => ({ ref, dependsOn: [...children].sort() })),
}

writeFileSync(outputPath, JSON.stringify(bom, null, 2) + '\n')
console.log(
  `SBOM: ${components.size} components, ${edges.size} dependency records`,
)
