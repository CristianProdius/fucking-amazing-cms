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

function main() {
  const version = process.argv[2]
  if (!version) {
    console.error('Usage: node tools/audiviz/overrides.mjs <version>')
    process.exit(1)
  }

  const output = execFileSync(
    'gh',
    ['release', 'view', `audiviz-v${version}`, '-R', GITHUB_REPO, '--json', 'assets'],
    { encoding: 'utf8' },
  )
  const { assets } = JSON.parse(output)
  const packages = readFileSync(new URL('./packages.txt', import.meta.url), 'utf8')
    .split('\n')
    .filter(Boolean)

  const overrides = buildOverrides({ assets, packages, version })
  console.log(JSON.stringify({ pnpm: { overrides } }, null, 2))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
