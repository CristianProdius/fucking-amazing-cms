import assert from 'node:assert/strict'
import { test } from 'node:test'

import { buildOverrides } from './overrides.mjs'

const version = '4.0.0-beta.15.audiviz.1'
const url = (name) => `https://example.com/${name}`
const asset = (name) => ({ name, url: url(name) })

test('maps payload and scoped tarballs to exact package names', () => {
  const assets = [`payloadcms-db-postgres-${version}.tgz`, `payload-${version}.tgz`].map(asset)

  assert.deepEqual(buildOverrides({ assets, packages: ['payload', 'db-postgres'], version }), {
    '@payloadcms/db-postgres': url(`payloadcms-db-postgres-${version}.tgz`),
    payload: url(`payload-${version}.tgz`),
  })
})

test('ignores assets that are not in the package list', () => {
  const assets = [`payload-${version}.tgz`, 'notes.txt'].map(asset)

  assert.deepEqual(Object.keys(buildOverrides({ assets, packages: ['payload'], version })), [
    'payload',
  ])
})

test('throws when a package has no tarball in the release', () => {
  assert.throws(
    () =>
      buildOverrides({
        assets: [asset(`payload-${version}.tgz`)],
        packages: ['payload', 'ui'],
        version,
      }),
    /payloadcms-ui-4\.0\.0-beta\.15\.audiviz\.1\.tgz/,
  )
})
