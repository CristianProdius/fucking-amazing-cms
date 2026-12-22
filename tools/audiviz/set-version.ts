/**
 * Writes one version into the root package.json and every package in upstream's publish list.
 *
 * Same steps as the private `setVersion` in tools/releaser/src/lib/getWorkspace.ts, which cannot
 * be called with an explicit version. All packages are stamped, not only the ones AudiViz uses,
 * because `checkPayloadDependencies` rejects mixed Payload versions.
 *
 * Usage: pnpm exec tsx tools/audiviz/set-version.ts 4.0.0-beta.15.audiviz.1
 */
import fs from 'node:fs/promises'
import path from 'node:path'

import { PROJECT_ROOT } from '../constants/src/index.js'
import { getPackageDetails } from '../releaser/src/lib/getPackageDetails.js'
import { packagePublishList } from '../releaser/src/lib/publishList.js'

const version = process.argv[2]

if (!version) {
  throw new Error('Usage: tsx tools/audiviz/set-version.ts <version>')
}

const packages = await getPackageDetails(packagePublishList)
const manifestPaths = ['package.json', ...packages.map((pkg) => `${pkg.packagePath}/package.json`)]

for (const manifestPath of manifestPaths) {
  const absolutePath = path.resolve(PROJECT_ROOT, manifestPath)
  const manifest = JSON.parse(await fs.readFile(absolutePath, 'utf8'))
  manifest.version = version
  await fs.writeFile(absolutePath, `${JSON.stringify(manifest, null, 2)}\n`)
}

console.log(`Stamped ${version} on ${manifestPaths.length} package.json files`)
