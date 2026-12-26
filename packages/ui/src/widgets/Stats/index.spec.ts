import type { WidgetServerProps } from 'payload'

import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { ConfiguredCounter } from './buildCounter.js'

import { StatsWidget } from './index.js'

const count = vi.fn()
const error = vi.fn()

const events = {
  slug: 'events',
  admin: {},
  fields: [{ name: 'startsAt', type: 'date' }],
  labels: { plural: 'Events' },
}

const render = async (counter: ConfiguredCounter, defaultTimezone?: string) => {
  const props = {
    permissions: { collections: { events: { read: true } } },
    req: {
      i18n: { language: 'en', t: (key: string) => key },
      payload: {
        collections: { events: { config: events } },
        config: {
          admin: { timezones: { defaultTimezone } },
          collections: [events],
          globals: [],
          routes: { admin: '/admin' },
        },
        count,
        logger: { error },
      },
      user: {},
    },
    widgetData: { counters: [{ relatedCollection: 'events', ...counter }] },
  }

  return renderToStaticMarkup(await StatsWidget(props as unknown as WidgetServerProps))
}

describe('StatsWidget', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-12-26T22:30:00Z') })
    count.mockResolvedValue({ totalDocs: 3 })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.resetAllMocks()
  })

  it('counts and links with the same window, in the default time zone', async () => {
    const html = await render(
      { dateField: 'startsAt', days: 1, direction: 'future' },
      'Europe/Chisinau',
    )
    const where = {
      startsAt: {
        greater_than_equal: '2026-12-26T22:00:00.000Z',
        less_than: '2026-12-27T22:00:00.000Z',
      },
    }

    expect(count).toHaveBeenCalledWith(expect.objectContaining({ where }))
    expect(html).toContain(new URLSearchParams({ where: JSON.stringify(where) }).toString())
  })

  it('starts today in UTC without a default time zone', async () => {
    await render({ dateField: 'startsAt', direction: 'future' })

    expect(count).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { startsAt: { greater_than_equal: '2026-12-26T00:00:00.000Z' } },
      }),
    )
  })

  it('shows and logs an error for an unknown date field', async () => {
    const html = await render({ dateField: 'missing', days: 7 })

    expect(count).not.toHaveBeenCalled()
    expect(error).toHaveBeenCalledOnce()
    expect(html).toContain('–')
    expect(html).toContain('dashboard:widgetQueryError')
    expect(html).not.toContain('href')
  })
})
