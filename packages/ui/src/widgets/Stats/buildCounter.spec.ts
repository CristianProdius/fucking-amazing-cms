import { describe, expect, it } from 'vitest'

import { buildCounterQuery, listURL } from './buildCounter.js'

const now = new Date('2026-12-26T12:00:00Z')

describe('buildCounterQuery', () => {
  it('passes a plain filter through', () => {
    expect(buildCounterQuery({ now, where: { _status: { equals: 'published' } } })).toEqual({
      _status: { equals: 'published' },
    })
  })

  it('adds a createdAt window for the last N days', () => {
    expect(buildCounterQuery({ days: 7, now })).toEqual({
      createdAt: { greater_than: '2026-12-19T12:00:00.000Z' },
    })
  })

  it('combines the filter and the window', () => {
    expect(buildCounterQuery({ days: 1, now, where: { status: { equals: 'new' } } })).toEqual({
      and: [
        { status: { equals: 'new' } },
        { createdAt: { greater_than: '2026-12-25T12:00:00.000Z' } },
      ],
    })
  })

  it('ignores a non-positive number of days', () => {
    expect(buildCounterQuery({ days: 0, now })).toBeUndefined()
  })
})

describe('listURL', () => {
  it('puts the filter and the language in the address', () => {
    expect(
      listURL({
        adminRoute: '/admin',
        collection: 'pages',
        locale: 'ro',
        where: { _status: { equals: 'published' } },
      }),
    ).toBe(
      '/admin/collections/pages?locale=ro&where=%7B%22_status%22%3A%7B%22equals%22%3A%22published%22%7D%7D',
    )
  })

  it('has no query when there is nothing to filter', () => {
    expect(listURL({ adminRoute: '/admin', collection: 'pages' })).toBe('/admin/collections/pages')
  })
})
