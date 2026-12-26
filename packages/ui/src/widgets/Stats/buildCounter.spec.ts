import type { Where } from 'payload'

import { transformWhereQuery, validateWhereQuery } from 'payload/shared'
import { describe, expect, it } from 'vitest'

import type { ConfiguredCounter } from './buildCounter.js'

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

  describe('with a date field and a direction', () => {
    it('uses another date field for the last N days', () => {
      expect(buildCounterQuery({ dateField: 'publishedAt', days: 7, now })).toEqual({
        publishedAt: { greater_than: '2026-12-19T12:00:00.000Z' },
      })
    })

    it('counts the next N days from the start of today', () => {
      expect(
        buildCounterQuery({ dateField: 'startsAt', days: 7, direction: 'future', now }),
      ).toEqual({
        startsAt: {
          greater_than_equal: '2026-12-26T00:00:00.000Z',
          less_than: '2027-01-02T00:00:00.000Z',
        },
      })
    })

    it.each([undefined, 0, -1])('counts everything upcoming when days is %s', (days) => {
      expect(buildCounterQuery({ dateField: 'startsAt', days, direction: 'future', now })).toEqual({
        startsAt: { greater_than_equal: '2026-12-26T00:00:00.000Z' },
      })
    })

    it('treats an unknown direction as the past', () => {
      const direction = 'sideways' as ConfiguredCounter['direction']
      expect(buildCounterQuery({ days: 7, direction, now })).toEqual({
        createdAt: { greater_than: '2026-12-19T12:00:00.000Z' },
      })
      expect(buildCounterQuery({ direction, now })).toBeUndefined()
    })

    it('treats values emptied in the drawer as not set', () => {
      const emptied = { dateField: '', direction: null } as unknown as ConfiguredCounter
      expect(buildCounterQuery({ ...emptied, days: 7, now })).toEqual({
        createdAt: { greater_than: '2026-12-19T12:00:00.000Z' },
      })
    })

    it('adds the future window to a filter from the drawer', () => {
      const status = { status: { equals: 'new' } }
      const result = buildCounterQuery({
        dateField: 'startsAt',
        days: 1,
        direction: 'future',
        now,
        where: { or: [{ and: [status] }] },
      })
      expect(result).toEqual({
        or: [
          {
            and: [
              status,
              {
                startsAt: {
                  greater_than_equal: '2026-12-26T00:00:00.000Z',
                  less_than: '2026-12-27T00:00:00.000Z',
                },
              },
            ],
          },
        ],
      })
      expect(validateWhereQuery(result!)).toBe(true)
    })
  })

  describe('start of today in a time zone', () => {
    const range = (timeZone: string, at: string, days?: number) =>
      buildCounterQuery({
        dateField: 'startsAt',
        days,
        direction: 'future',
        now: new Date(at),
        timeZone,
      })?.startsAt

    it.each([
      // Local date is already 27 December.
      ['Europe/Chisinau', '2026-12-26T22:30:00Z', '2026-12-26T22:00:00.000Z'],
      // Summer time: 23:30 on 1 July.
      ['Europe/Chisinau', '2026-07-01T20:30:00Z', '2026-06-30T21:00:00.000Z'],
      ['America/New_York', '2026-12-26T02:00:00Z', '2026-12-25T05:00:00.000Z'],
      // The clocks change on this day, after midnight.
      ['Australia/Sydney', '2026-10-04T05:00:00Z', '2026-10-03T14:00:00.000Z'],
      ['Australia/Sydney', '2026-04-05T05:00:00Z', '2026-04-04T13:00:00.000Z'],
      // The clocks skip midnight, so the day starts at 01:00.
      ['America/Santiago', '2026-09-06T15:00:00Z', '2026-09-06T04:00:00.000Z'],
    ])('%s at %s', (timeZone, at, expected) => {
      expect(range(timeZone, at)).toEqual({ greater_than_equal: expected })
    })

    it('ends at a local midnight when the clocks change inside the window', () => {
      expect(range('Europe/Chisinau', '2026-10-24T12:00:00Z', 3)).toEqual({
        greater_than_equal: '2026-10-23T21:00:00.000Z',
        less_than: '2026-10-26T22:00:00.000Z',
      })
    })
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
