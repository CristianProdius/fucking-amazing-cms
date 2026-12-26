import type { Field, SanitizedConfig } from 'payload'

import { expect } from 'vitest'

// eslint-disable-next-line payload/no-relative-monorepo-imports -- internal helper, not exported by the package
import { draftLocales, draftWhere } from '../../packages/ui/src/widgets/Drafts/draftLocales.js'
import { test } from '../__helpers/int/vitest.js'
import { pagesSlug } from './collections/Pages.js'
import { siteShellSlug } from './globals/SiteShell.js'

const getNames = (fields: Field[] = []) =>
  fields.flatMap((field) => ('name' in field ? [field.name] : []))

const getWidgetFields = (config: SanitizedConfig, slug: string) => {
  const widgets = config.admin.dashboard.widgets.filter((widget) => widget.slug === slug)
  // Two widgets with one slug would mean that ours hides the built-in one.
  expect(widgets).toHaveLength(1)

  return widgets[0]?.fields
}

const getRowNames = (fields: Field[] | undefined, name: string) => {
  const array = fields?.find((field) => 'name' in field && field.name === name)

  return array?.type === 'array' ? getNames(array.fields) : []
}

test.suite('AudiViz dashboard widgets', { config: './config.ts' }, () => {
  test('registers the three widgets with their fields', ({ config }) => {
    const quickActions = getWidgetFields(config, 'quick-actions')
    const stats = getWidgetFields(config, 'stats')

    expect(getNames(getWidgetFields(config, 'drafts'))).toEqual([
      'collections',
      'includeGlobals',
      'limit',
    ])
    expect(getNames(quickActions)).toEqual(['actions'])
    expect(getRowNames(quickActions, 'actions')).toContain('kind')
    expect(getNames(stats)).toEqual(['counters'])
    expect(getRowNames(stats, 'counters')).toContain('relatedCollection')
  })

  test('finds drafts per language, also on a published page', async ({ config, payload }) => {
    const locales = config.localization ? config.localization.localeCodes : []
    // `payload.count` ignores versions, so the widget reads the totals from `find`.
    const countDrafts = async (inLocales: string[]) => {
      const { totalDocs } = await payload.find({
        collection: pagesSlug,
        draft: true,
        limit: 1,
        overrideAccess: true,
        where: draftWhere(true, inLocales),
      })

      return totalDocs
    }
    const before = { all: await countDrafts(locales), ru: await countDrafts(['ru']) }

    const page = await payload.create({
      collection: pagesSlug,
      data: { slug: 'ciorna', _status: 'published', pageType: 'standard', title: 'Ciornă' },
      locale: 'ro',
      overrideAccess: true,
    })
    await payload.update({
      id: page.id,
      collection: pagesSlug,
      data: { _status: 'draft', title: 'Черновик' },
      draft: true,
      locale: 'ru',
      overrideAccess: true,
    })

    const all = await payload.findByID({
      id: page.id,
      collection: pagesSlug,
      draft: true,
      locale: 'all',
      overrideAccess: true,
    })

    expect(draftLocales(all._status, locales)).toEqual(['ru'])
    expect(await countDrafts(locales)).toBe(before.all + 1)
    expect(await countDrafts(['ru'])).toBe(before.ru + 1)
  })

  test('finds a draft of the header and footer', async ({ config, payload }) => {
    const locales = config.localization ? config.localization.localeCodes : []
    const getDraftLocales = async () => {
      const siteShell = await payload.findGlobal({
        slug: siteShellSlug,
        draft: true,
        locale: 'all',
        overrideAccess: true,
        select: { _status: true, updatedAt: true },
      })
      expect(siteShell.updatedAt).toBeTruthy()

      return draftLocales(siteShell._status, locales)
    }

    for (const locale of ['ro', 'ru', 'en'] as const) {
      await payload.updateGlobal({
        slug: siteShellSlug,
        data: { _status: 'published', footerText: 'AudiViz' },
        locale,
        overrideAccess: true,
      })
    }
    expect(await getDraftLocales()).toEqual([])

    await payload.updateGlobal({
      slug: siteShellSlug,
      data: { _status: 'draft', footerText: 'АудиВиз' },
      draft: true,
      locale: 'ru',
      overrideAccess: true,
    })
    expect(await getDraftLocales()).toEqual(['ru'])
  })
})
