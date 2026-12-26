import type { Where } from 'payload'

import { transformWhereQuery, validateWhereQuery } from 'payload/shared'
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

  describe('with a filter from the drawer and a window', () => {
    const window = { createdAt: { greater_than: '2026-12-25T12:00:00.000Z' } }
    const build = (where: Where) => buildCounterQuery({ days: 1, now, where })

    it('adds the window to the group, in the shape the filter bar reads', () => {
      const result = build({ or: [{ and: [{ status: { equals: 'new' } }] }] })
      expect(result).toEqual({ or: [{ and: [{ status: { equals: 'new' } }, window] }] })
      expect(validateWhereQuery(result!)).toBe(true)
    })

    it('adds the window to every group', () => {
      const result = build({
        or: [{ and: [{ status: { equals: 'new' } }] }, { status: { equals: 'read' } }],
      })
      expect(result).toEqual({
        or: [
          { and: [{ status: { equals: 'new' } }, window] },
          { and: [{ status: { equals: 'read' } }, window] },
        ],
      })
      expect(validateWhereQuery(result!)).toBe(true)
    })

    it.each<[string, Where]>([
      ['an empty "or"', { or: [] }],
      ['an empty group', { or: [{ and: [] }] }],
      ['an empty filter', {}],
    ])('returns only the window for %s', (_, where) => {
      const result = build(where)
      expect(result).toEqual(window)
      expect(validateWhereQuery(transformWhereQuery(result!))).toBe(true)
    })

    // The database ignores an empty group; with the window added it would match every recent document.
    it('drops an empty group next to a filled one', () => {
      expect(build({ or: [{ and: [] }, { and: [{ status: { equals: 'new' } }] }] })).toEqual({
        or: [{ and: [{ status: { equals: 'new' } }, window] }],
      })
    })

    it('keeps every condition when "or" has siblings', () => {
      const both = {
        and: [{ status: { equals: 'new' } }],
        or: [{ title: { equals: 'a' } }, { title: { equals: 'b' } }],
      }
      const sibling = { or: both.or, status: { equals: 'new' } } as Where
      expect(build(both)).toEqual({ or: [{ and: [both, window] }] })
      expect(build(sibling)).toEqual({ or: [{ and: [sibling, window] }] })
    })
  })

  it('leaves the filter unchanged without a window', () => {
    const where = { or: [{ and: [{ status: { equals: 'new' } }] }] }
    expect(buildCounterQuery({ now, where })).toBe(where)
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
