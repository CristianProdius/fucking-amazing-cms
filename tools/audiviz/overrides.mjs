/**
 * Prints the `pnpm.overrides` block that points AudiViz at the tarballs of a fork release.
 *
 * Usage: node tools/audiviz/overrides.mjs 4.0.0-beta.15.audiviz.1
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const GITHUB_REPO = 'CristianProdius/fucking-amazing-cms'

/**
 * @param {{ assets: { name: string, url: string }[], packages: string[], version: string }} args
 * @returns {Record<string, string>} exact package name -> tarball URL, sorted by name
 */
export function buildOverrides({ assets, packages, version }) {
  const urlsByFile = new Map(assets.map((asset) => [asset.name, asset.url]))

  const entries = packages.map((shortName) => {
    const isCore = shortName === 'payload'
    const file = `${isCore ? 'payload' : `payloadcms-${shortName}`}-${version}.tgz`
    const url = urlsByFile.get(file)
    if (!url) {
      throw new Error(`Release has no asset named ${file}`)
    }
    return [isCore ? 'payload' : `@payloadcms/${shortName}`, url]
  })

  return Object.fromEntries(entries.sort(([a], [b]) => (a < b ? -1 : 1)))
}

/**
 * @param {{ error: { code?: string, message: string, stderr?: string }, version: string }} args
 * @returns {string} what went wrong with `gh release view`, and what to do about it
 */
export function describeGhError({ error, version }) {
  if (error.code === 'ENOENT') {
    return 'The GitHub CLI (gh) is not installed: https://cli.github.com'
  }
  const reason = error.stderr?.trim() || error.message
  if (reason.includes('release not found')) {
    return `No release audiviz-v${version} in ${GITHUB_REPO}. List them with: gh release list -R ${GITHUB_REPO}`
  }
  return `Cannot read release audiviz-v${version}: ${reason}`
}

function fail(message) {
  console.error(`ERROR: ${message}`)
  process.exit(1)
}

function main() {
  const version = process.argv[2]
  if (!version) {
    console.error('Usage: node tools/audiviz/overrides.mjs <version>')
    process.exit(1)
  }

  let output
  try {
    output = execFileSync(
      'gh',
      ['release', 'view', `audiviz-v${version}`, '-R', GITHUB_REPO, '--json', 'assets'],
      { encoding: 'utf8', stdio: 'pipe' },
    )
  } catch (error) {
    fail(describeGhError({ error, version }))
  }
  const { assets } = JSON.parse(output)
  const packages = readFileSync(new URL('./packages.txt', import.meta.url), 'utf8')
    .split('\n')
    .filter(Boolean)

  let overrides
  try {
    overrides = buildOverrides({ assets, packages, version })
  } catch (error) {
    fail(`${error.message}. The upload may be incomplete, see docs/audiviz/RELEASING.md`)
  }
  console.log(JSON.stringify({ pnpm: { overrides } }, null, 2))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
