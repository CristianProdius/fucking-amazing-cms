import { expect } from 'vitest'

import { test } from '../__helpers/int/vitest.js'
import { documentsSlug } from './collections/Documents.js'
import { mediaSlug } from './collections/Media.js'
import { newsSlug } from './collections/News.js'
import { pagesSlug } from './collections/Pages.js'
import { siteShellSlug } from './globals/SiteShell.js'

test.suite('AudiViz content', { config: './config.ts' }, () => {
  test('seeds a page that has no Russian translation', async ({ payload }) => {
    const { docs } = await payload.find({
      collection: pagesSlug,
      locale: 'all',
      overrideAccess: true,
    })

    expect(docs).toHaveLength(1)
    expect(docs[0]?.title).toStrictEqual({ en: 'About us', ro: 'Despre noi' })
  })

  test('seeds a draft article, an image, a PDF and the site shell', async ({ payload }) => {
    const news = await payload.find({ collection: newsSlug, draft: true, overrideAccess: true })
    const media = await payload.find({ collection: mediaSlug, overrideAccess: true })
    const documents = await payload.find({ collection: documentsSlug, overrideAccess: true })
    const siteShell = await payload.findGlobal({ slug: siteShellSlug, overrideAccess: true })

    expect(news.docs[0]?._status).toBe('draft')
    expect(news.docs[0]?.tags).toStrictEqual(['atelier', 'familie'])
    expect(media.docs[0]?.mimeType).toBe('image/png')
    expect(documents.docs[0]?.mimeType).toBe('application/pdf')
    expect(siteShell.navLinks?.[0]?.label).toBe('Noutăți')
  })

  test('rejects a file that is not a PDF in documents', async ({ payload }) => {
    await expect(
      payload.create({
        collection: documentsSlug,
        data: { title: 'Nu este PDF' },
        file: {
          name: 'note.txt',
          data: Buffer.from('text'),
          mimetype: 'text/plain',
          size: 4,
        },
        overrideAccess: true,
      }),
    ).rejects.toThrow('The following field is invalid: file')
  })
})
