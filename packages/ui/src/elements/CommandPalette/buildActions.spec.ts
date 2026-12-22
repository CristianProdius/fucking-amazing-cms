import type { I18nClient } from '@payloadcms/translations'
import type {
  ClientCollectionConfig,
  ClientGlobalConfig,
  SanitizedPermissions,
  VisibleEntities,
} from 'payload'

import { describe, expect, it } from 'vitest'

import { buildActions } from './buildActions.js'
import { filterActions } from './filterActions.js'

// getTranslation returns string labels as-is, and i18n.t echoes the key — enough for these tests.
const i18n = { language: 'en', t: (key: string) => key, translations: {} } as unknown as I18nClient

const makeCollection = (slug: string) =>
  ({
    admin: {},
    labels: { plural: slug, singular: slug },
    slug,
  }) as unknown as ClientCollectionConfig

const makeGlobal = (slug: string) =>
  ({ admin: {}, label: slug, slug }) as unknown as ClientGlobalConfig

const args = (
  permissions: SanitizedPermissions,
  visibleEntities: VisibleEntities = {
    collections: ['posts', 'pages', 'media'],
    globals: ['settings'],
  },
) => ({
  adminRoute: '/admin',
  collections: [makeCollection('posts'), makeCollection('pages'), makeCollection('media')],
  globals: [makeGlobal('settings')],
  i18n,
  permissions,
  visibleEntities,
})

describe('buildActions', () => {
  it('includes only readable entities and adds createHref only with create permission', () => {
    const groups = buildActions(
      args({
        collections: {
          media: { read: true },
          pages: { create: true, read: true },
          posts: { read: true },
        },
        globals: { settings: { read: true } },
      } as unknown as SanitizedPermissions),
    )

    expect(groups.map((g) => g.label)).toEqual(['general:collections', 'general:globals'])

    const collections = groups[0].actions
    expect(collections.map((a) => a.id)).toEqual([
      'collection-posts',
      'collection-pages',
      'collection-media',
    ])
    expect(collections.find((a) => a.id === 'collection-pages')?.createHref).toBe(
      '/admin/collections/pages/create',
    )
    expect(collections.find((a) => a.id === 'collection-posts')?.createHref).toBeUndefined()

    const globals = groups[1].actions
    expect(globals[0]).toMatchObject({ href: '/admin/globals/settings', id: 'global-settings' })
    expect(globals[0].createHref).toBeUndefined()
  })

  it('omits entities without read permission and omits empty groups', () => {
    const groups = buildActions(
      args({ collections: { posts: { read: true } } } as unknown as SanitizedPermissions),
    )
    expect(groups).toHaveLength(1)
    expect(groups[0].actions.map((a) => a.id)).toEqual(['collection-posts'])
  })

  it('excludes entities with admin.group === false', () => {
    const hidden = {
      admin: { group: false },
      labels: { plural: 'secret', singular: 'secret' },
      slug: 'secret',
    } as unknown as ClientCollectionConfig
    const groups = buildActions({
      adminRoute: '/admin',
      collections: [hidden],
      globals: [],
      i18n,
      permissions: { collections: { secret: { read: true } } } as unknown as SanitizedPermissions,
      visibleEntities: { collections: ['secret'], globals: [] },
    })
    expect(groups).toHaveLength(0)
  })

  it('excludes entities not in visibleEntities even when read permission is granted', () => {
    const groups = buildActions(
      args(
        {
          collections: { posts: { read: true }, pages: { read: true } },
          globals: { settings: { read: true } },
        } as unknown as SanitizedPermissions,
        { collections: [], globals: [] },
      ),
    )
    expect(groups).toHaveLength(0)
  })

  it('groups entities by admin.group, in nav order, after the ones without a group', () => {
    const makeGrouped = (slug: string, group: string) => ({
      ...makeCollection(slug),
      admin: { group },
    })
    const groups = buildActions({
      adminRoute: '/admin',
      collections: [
        makeGrouped('pages', 'Website'),
        makeGrouped('news', 'Blog'),
        makeCollection('posts'),
      ],
      globals: [{ ...makeGlobal('site-shell'), admin: { group: 'Website' } }],
      i18n,
      permissions: {
        collections: { news: { read: true }, pages: { read: true }, posts: { read: true } },
        globals: { 'site-shell': { read: true } },
      } as unknown as SanitizedPermissions,
      visibleEntities: { collections: ['news', 'pages', 'posts'], globals: ['site-shell'] },
    })

    expect(groups.map(({ actions, label }) => [label, actions.map(({ id }) => id)])).toEqual([
      ['general:collections', ['collection-posts']],
      ['Website', ['collection-pages', 'global-site-shell']],
      ['Blog', ['collection-news']],
    ])
  })
})

describe('filterActions', () => {
  const groups = buildActions(
    args({
      collections: { media: { read: true }, pages: { read: true }, posts: { read: true } },
      globals: { settings: { read: true } },
    } as unknown as SanitizedPermissions),
  )

  it('returns groups unchanged for an empty query', () => {
    expect(filterActions(groups, '')).toEqual(groups)
  })

  it('filters non-matches and removes emptied groups', () => {
    const filtered = filterActions(groups, 'pa')
    expect(filtered).toHaveLength(1)
    expect(filtered[0].actions.map((a) => a.id)).toEqual(['collection-pages'])
  })

  it('orders groups by their best match, keeping nav order for ties and an empty query', () => {
    const makeGroup = (label: string, actionLabels: string[]) => ({
      actions: actionLabels.map((actionLabel) => ({
        id: `collection-${actionLabel}`,
        type: 'collection' as const,
        href: `/admin/collections/${actionLabel}`,
        label: actionLabel,
      })),
      label,
    })
    const groups = [
      makeGroup('Weak', ['Uploads Twos']),
      makeGroup('Best', ['Blog Posts', 'Posts']),
      makeGroup('Tied', ['Posts']),
    ]

    expect(filterActions(groups, 'posts').map(({ label }) => label)).toEqual([
      'Best',
      'Tied',
      'Weak',
    ])
    expect(filterActions(groups, 'posts')[0].actions[0].label).toBe('Posts')
    expect(filterActions(groups, '').map(({ label }) => label)).toEqual(['Weak', 'Best', 'Tied'])
  })
})
