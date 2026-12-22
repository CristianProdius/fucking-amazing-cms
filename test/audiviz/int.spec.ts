import { expect } from 'vitest'

import { test } from '../__helpers/int/vitest.js'
import { devUser } from '../credentials.js'
import { mediaSlug } from './collections/Media.js'
import { pagesSlug } from './collections/Pages.js'

test.suite('AudiViz config', { config: './config.ts' }, () => {
  test('offers the admin in English and Romanian only', ({ config }) => {
    expect(Object.keys(config.i18n.supportedLanguages).sort()).toEqual(['en', 'ro'])
  })

  test('uses ro as the default of the three content locales', ({ config }) => {
    if (!config.localization) {
      throw new Error('localization is disabled')
    }
    expect(config.localization.defaultLocale).toBe('ro')
    expect(config.localization.localeCodes).toEqual(['ro', 'ru', 'en'])
  })

  test('logs in the seeded admin', async ({ restClient }) => {
    const response = await restClient.POST('/users/login', {
      body: JSON.stringify({ email: devUser.email, password: devUser.password }),
    })
    const { user } = await response.json()

    expect(response.status).toBe(200)
    expect(user.role).toBe('admin')
  })

  test('registers the AudiViz image variants', ({ payload }) => {
    const { variants } = payload.collections[mediaSlug].config.upload

    expect(variants?.map(({ name }) => name)).toEqual(['thumbnail', 'card', 'hero'])
  })

  test('stores blocks per locale and falls back to ro', async ({ payload }) => {
    const page = await payload.create({
      collection: pagesSlug,
      data: {
        slug: 'despre',
        blocks: [{ blockType: 'hero', heading: 'Despre noi' }],
        pageType: 'standard',
        title: 'Despre noi',
      },
      locale: 'ro',
      overrideAccess: true,
    })
    await payload.update({
      id: page.id,
      collection: pagesSlug,
      data: { blocks: [{ blockType: 'hero', heading: 'О нас' }], title: 'О нас' },
      locale: 'ru',
      overrideAccess: true,
    })

    const ru = await payload.findByID({
      id: page.id,
      collection: pagesSlug,
      locale: 'ru',
      overrideAccess: true,
    })
    const en = await payload.findByID({
      id: page.id,
      collection: pagesSlug,
      locale: 'en',
      overrideAccess: true,
    })

    const ro = await payload.findByID({
      id: page.id,
      collection: pagesSlug,
      locale: 'ro',
      overrideAccess: true,
    })

    expect(ru.blocks?.[0]).toMatchObject({ blockType: 'hero', heading: 'О нас' })
    expect(ro.blocks?.[0]).toMatchObject({ blockType: 'hero', heading: 'Despre noi' })
    expect(en.title).toBe('Despre noi')
    expect(en.blocks?.[0]).toMatchObject({ blockType: 'hero', heading: 'Despre noi' })
  })
})
