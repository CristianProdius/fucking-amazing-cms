import { createPayloadRequest } from 'payload'
import { expect } from 'vitest'

// eslint-disable-next-line payload/no-relative-monorepo-imports -- internal helper, not exported by the package
import { getNavBadgeCounts } from '../../packages/ui/src/elements/Nav/getNavBadgeCounts.js'
import { test } from '../__helpers/int/vitest.js'
import { devUser } from '../credentials.js'
import { contactMessagesSlug } from './collections/ContactMessages.js'
import { usersSlug } from './collections/Users.js'

test.suite('AudiViz nav badges', { config: './config.ts' }, () => {
  test('should count the new contact messages for users who can read them', async ({ payload }) => {
    const { docs: users } = await payload.find({
      collection: usersSlug,
      overrideAccess: true,
      where: { email: { equals: devUser.email } },
    })
    const collections = [payload.collections[contactMessagesSlug].config]
    const { totalDocs } = await payload.count({
      collection: contactMessagesSlug,
      overrideAccess: true,
      where: { status: { equals: 'new' } },
    })

    await payload.create({
      collection: contactMessagesSlug,
      data: { name: 'Ana', email: 'ana@example.com', message: 'Bună ziua', status: 'new' },
      overrideAccess: true,
    })
    await payload.create({
      collection: contactMessagesSlug,
      data: { name: 'Ion', email: 'ion@example.com', message: 'Bună ziua', status: 'read' },
      overrideAccess: true,
    })

    const adminReq = await createPayloadRequest({ payload, user: users[0] })
    expect(await getNavBadgeCounts({ collections, req: adminReq })).toEqual({
      [contactMessagesSlug]: totalDocs + 1,
    })

    const anonymousReq = await createPayloadRequest({ payload })
    expect(await getNavBadgeCounts({ collections, req: anonymousReq })).toEqual({})
  })
})
