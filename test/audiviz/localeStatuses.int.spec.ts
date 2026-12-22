import type { PayloadRequest } from 'payload'

import { createPayloadRequest } from 'payload'
import { expect } from 'vitest'

// eslint-disable-next-line payload/no-relative-monorepo-imports -- internal helper, not exported by the package
import { getLocaleStatuses } from '../../packages/ui/src/utilities/getLocaleStatuses.js'
import { test } from '../__helpers/int/vitest.js'
import { devUser } from '../credentials.js'
import { pagesSlug } from './collections/Pages.js'
import { usersSlug } from './collections/Users.js'

test.suite('AudiViz language states', { config: './config.ts' }, () => {
  test('should tell the languages of a page apart', async ({ payload }) => {
    const { docs: users } = await payload.find({
      collection: usersSlug,
      overrideAccess: true,
      where: { email: { equals: devUser.email } },
    })
    const req: PayloadRequest = await createPayloadRequest({ payload, user: users[0] })
    const page = await payload.create({
      collection: pagesSlug,
      data: { slug: 'stari', _status: 'published', pageType: 'standard', title: 'Stări' },
      locale: 'ro',
      overrideAccess: true,
    })
    const collectionConfig = payload.collections[pagesSlug].config
    const getStates = async () => {
      const statuses = await getLocaleStatuses({ id: page.id, collectionConfig, req })

      return Object.fromEntries(
        Object.entries(statuses ?? {}).map(([locale, { state }]) => [locale, state]),
      )
    }

    expect(await getStates()).toEqual({ en: 'missing', ro: 'published', ru: 'missing' })

    await payload.update({
      id: page.id,
      collection: pagesSlug,
      data: { _status: 'draft', title: 'Состояния' },
      draft: true,
      locale: 'ru',
      overrideAccess: true,
    })
    await payload.update({
      id: page.id,
      collection: pagesSlug,
      data: { _status: 'draft', title: 'Stările' },
      draft: true,
      locale: 'ro',
      overrideAccess: true,
    })

    expect(await getStates()).toEqual({ en: 'missing', ro: 'changed', ru: 'draft' })
  })

  test('should keep the other languages published when another user edits one', async ({
    payload,
  }) => {
    const {
      docs: [firstUser],
    } = await payload.find({
      collection: usersSlug,
      overrideAccess: true,
      where: { email: { equals: devUser.email } },
    })
    const secondUser = await payload.create({
      collection: usersSlug,
      data: { email: 'second-editor@audiviz.test', password: 'test', role: 'editor' },
      overrideAccess: true,
    })
    const page = await payload.create({
      collection: pagesSlug,
      data: { slug: 'autor', _status: 'published', pageType: 'standard', title: 'Autor' },
      locale: 'ro',
      overrideAccess: true,
      user: firstUser,
    })

    for (const [locale, title] of [
      ['ru', 'Автор'],
      ['en', 'Author'],
    ] as const) {
      await payload.update({
        id: page.id,
        collection: pagesSlug,
        data: { _status: 'published', title },
        locale,
        overrideAccess: true,
        user: firstUser,
      })
    }

    await payload.update({
      id: page.id,
      collection: pagesSlug,
      data: { _status: 'draft', title: 'Autorul' },
      draft: true,
      locale: 'ro',
      overrideAccess: true,
      user: secondUser,
    })

    const draft = await payload.findByID({
      id: page.id,
      collection: pagesSlug,
      depth: 0,
      draft: true,
      locale: 'all',
      overrideAccess: true,
    })

    expect(draft.updatedBy).toMatchObject({ value: secondUser.id })
    expect(draft._status).toEqual({ en: 'published', ro: 'draft', ru: 'published' })
  })
})
