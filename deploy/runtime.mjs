// Build the runtime manifest from the checked-in lockfile, excluding development and mobile tools.
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs'
const root = 'tmp/vps/'
mkdirSync(root, { recursive: true })
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
const pkg = {
  name: 'dobromath',
  version: lock.version,
  private: true,
  type: 'module',
  dependencies: {},
}
const packages = { '': pkg }
function include(name, parent = '') {
  const local = parent + '/node_modules/' + name
  const path = lock.packages[local] ? local : 'node_modules/' + name
  if (packages[path]) return
  const dep = lock.packages[path]
  if (
    !dep?.integrity ||
    !dep.resolved.startsWith('https://registry.npmjs.org/')
  )
    throw Error(name)
  packages[path] = dep
  for (const key of Object.keys({
    ...dep.dependencies,
    ...dep.optionalDependencies,
  }))
    include(key, path)
}
for (const name of ['mathjax-full', '@resvg/resvg-js']) {
  include(name)
  pkg.dependencies[name] = packages['node_modules/' + name].version
}
for (const [file, body] of Object.entries({
  'package.json': pkg,
  'package-lock.json': { ...lock, packages },
}))
  writeFileSync(root + file, JSON.stringify(body, null, 2))
for (const path of ['server', 'shared', 'dist'])
  cpSync(path, root + path, { recursive: true })
for (const name of ['Dockerfile', 'compose.yaml', 'nginx.conf', 'dockerignore'])
  cpSync(
    'deploy/' + name,
    root + (name === 'dockerignore' ? '.dockerignore' : name),
  )
