import type { Payload } from 'payload'

import { ValidationError } from 'payload'
import { expect } from 'vitest'

import { test } from '../__helpers/int/vitest.js'
import { newsSlug } from './collections/News.js'

const createArticle = async ({
  slug,
  _status,
  payload,
}: {
  _status: 'draft' | 'published'
  payload: Payload
  slug: string
}) => {
  const draft = _status === 'draft'
  const { id } = await payload.create({
    collection: newsSlug,
    data: { _status, description: slug, title: `${slug} ro` },
    draft,
    locale: 'ro',
    overrideAccess: true,
  })
  await payload.update({
    id,
    collection: newsSlug,
    data: { _status, description: slug, title: `${slug} ru` },
    draft,
    locale: 'ru',
    overrideAccess: true,
  })

  return id
}

const runScheduled = async ({
  id,
  type,
  locale,
  payload,
}: {
  id: number | string
  locale?: string
  payload: Payload
  type: 'publish' | 'unpublish'
}) => {
  await payload.jobs.queue({
    input: { type, doc: { relationTo: newsSlug, value: String(id) }, locale },
    overrideAccess: true,
    task: 'schedulePublish',
  })
  await payload.jobs.run({ overrideAccess: true, silent: true })

  const { _status } = await payload.findByID({
    id,
    collection: newsSlug,
    locale: 'all',
    overrideAccess: true,
  })

  return _status as unknown as Record<string, string>
}

test.suite('AudiViz scheduled publishing', { config: './config.ts' }, () => {
  test('should publish only the scheduled locale', async ({ payload }) => {
    const id = await createArticle({ slug: 'o-limba', _status: 'draft', payload })

    expect(await runScheduled({ id, type: 'publish', locale: 'ru', payload })).toMatchObject({
      ro: 'draft',
      ru: 'published',
    })
  })

  test('should publish languages scheduled for the same minute in one run', async ({ payload }) => {
    const first = await createArticle({ slug: 'impreuna', _status: 'draft', payload })
    const second = await createArticle({ slug: 'separat', _status: 'draft', payload })
    const waitUntil = new Date(Date.now() - 1000)

    for (const [id, locale] of [
      [first, 'ro'],
      [first, 'ru'],
      [second, 'ru'],
    ] as const) {
      await payload.jobs.queue({
        input: { type: 'publish', doc: { relationTo: newsSlug, value: String(id) }, locale },
        overrideAccess: true,
        task: 'schedulePublish',
        waitUntil,
      })
    }
    await payload.jobs.run({ overrideAccess: true, silent: true })

    // The live document and the newest version, which is what the admin opens.
    for (const draft of [false, true]) {
      expect(
        await payload.findByID({
          id: first,
          collection: newsSlug,
          draft,
          locale: 'all',
          overrideAccess: true,
        }),
      ).toMatchObject({
        _status: { ro: 'published', ru: 'published' },
        title: { ro: 'impreuna ro', ru: 'impreuna ru' },
      })
    }
    expect(
      await payload.findByID({
        id: second,
        collection: newsSlug,
        draft: true,
        locale: 'all',
        overrideAccess: true,
      }),
    ).toMatchObject({
      _status: { ro: 'draft', ru: 'published' },
      title: { ro: 'separat ro', ru: 'separat ru' },
    })
  })

  test('should withdraw every locale when none is named', async ({ payload }) => {
    const id = await createArticle({ slug: 'toate', _status: 'published', payload })

    expect(await runScheduled({ id, type: 'unpublish', payload })).toMatchObject({
      ro: 'draft',
      ru: 'draft',
    })
  })

  test('should withdraw only the scheduled locale', async ({ payload }) => {
    const id = await createArticle({ slug: 'doar-ru', _status: 'published', payload })

    expect(await runScheduled({ id, type: 'unpublish', locale: 'ru', payload })).toMatchObject({
      ro: 'published',
      ru: 'draft',
    })
  })

  test('should name a field whose label lacks the admin language', ({ payload }) => {
    const error = new ValidationError(
      {
        errors: [{ label: { en: 'Title', ro: 'Titlu' }, message: 'x', path: 'title' }],
        req: {
          i18n: { fallbackLanguage: 'en', language: 'ru' },
          payload,
          t: (key: string) => key,
        } as never,
      },
      ((key: string) => key) as never,
    )

    expect(error.message).toContain('Title')
  })
})
