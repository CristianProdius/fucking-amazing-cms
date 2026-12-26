import { describe, expect, it } from 'vitest'

import { resolveActions } from './resolveActions.js'

const collections = [
  { labels: { plural: 'Pages', singular: 'Page' }, slug: 'pages' },
  { labels: { plural: 'News', singular: 'Article' }, slug: 'news' },
  { labels: { plural: 'Users', singular: 'User' }, slug: 'users' },
]
const globals = [{ label: 'Header', slug: 'header' }]
const permissions = {
  collections: {
    news: { create: true, read: true },
    pages: { create: false, read: true },
    users: {},
  },
  globals: { header: { read: true } },
}
const args = {
  adminRoute: '/admin',
  collections,
  globals,
  permissions,
  visible: ['pages', 'news', 'users'],
}

describe('resolveActions', () => {
  it('offers "create" for the first three collections the user may create in when nothing is configured', () => {
    const actions = resolveActions({ ...args, configured: [] })
    expect(actions.map((a) => a.href)).toEqual(['/admin/collections/news/create'])
    expect(actions[0]).toMatchObject({
      kind: 'create',
      label: { key: 'dashboard:widgetActionCreate', label: 'Article' },
    })
  })

  it('keeps configured actions in order and drops the ones the user may not use', () => {
    const actions = resolveActions({
      ...args,
      configured: [
        { collection: 'pages', kind: 'create' },
        { collection: 'pages', kind: 'list', label: 'All pages' },
        { global: 'header', kind: 'global' },
        { kind: 'url', label: 'Website', url: 'https://example.org' },
      ],
    })
    expect(actions.map((a) => [a.kind, a.href])).toEqual([
      ['list', '/admin/collections/pages'],
      ['global', '/admin/globals/header'],
      ['url', 'https://example.org'],
    ])
    expect(actions[0].label).toEqual({ label: 'All pages' })
  })

  it('leaves out a url action with no address and a global the user may not read', () => {
    const actions = resolveActions({
      ...args,
      configured: [{ kind: 'url' }, { global: 'footer', kind: 'global' }],
    })
    expect(actions).toEqual([])
  })

  it('keeps web, mail, phone and site addresses and drops every other kind', () => {
    const hrefs = (urls: string[]) =>
      resolveActions({
        ...args,
        configured: urls.map((url) => ({ kind: 'url' as const, url })),
      }).map((action) => action.href)

    const allowed = [
      'https://example.org',
      'HTTP://example.org',
      'mailto:office@example.org',
      'tel:+37322000000',
      '/ro/news',
    ]
    expect(hrefs(allowed)).toEqual(allowed)
    expect(hrefs([' https://example.org '])).toEqual(['https://example.org'])
    expect(
      hrefs([
        'javascript:alert(1)',
        ' JavaScript:alert(1)',
        'java\nscript:alert(1)',
        'data:text/html,x',
        'example.org',
      ]),
    ).toEqual([])
  })
})
