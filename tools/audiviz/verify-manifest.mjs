/**
 * Checks the package.json of a packed tarball. Prints each problem and exits 1 if there is one.
 *
 * Usage: node tools/audiviz/verify-manifest.mjs <version> < package.json
 */
import { readFileSync } from 'node:fs'

const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'peerDependencies',
]

const version = process.argv[2]
const manifest = JSON.parse(readFileSync(0, 'utf8'))
const problems = []

if (manifest.version !== version) {
  problems.push(`version is ${manifest.version}, expected ${version}`)
}

// pnpm replaces these protocols when it packs. npm clients cannot install a range that still has one.
for (const field of DEPENDENCY_FIELDS) {
  for (const [name, range] of Object.entries(manifest[field] ?? {})) {
    if (/^(?:workspace|catalog):/.test(range)) {
      problems.push(`${field}.${name} is still ${range}`)
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
