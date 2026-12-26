import type { Where } from 'payload'

import { formatAdminURL, transformWhereQuery } from 'payload/shared'

export type ConfiguredCounter = {
  /** The date the window applies to. Defaults to `createdAt`. */
  dateField?: string
  days?: number
  /** `past` counts the last `days`; `future` counts from the start of today on. */
  direction?: 'future' | 'past'
  label?: string
  link?: boolean
  locale?: string
  /** Named like this because `QueryPresetsWhereField` reads the collection from this sibling. */
  relatedCollection?: string
  where?: Where
}

/** Whether the filter restricts anything. The database ignores empty lists and empty conditions. */
const hasConditions = (where: Where): boolean =>
  Object.entries(where).some(([key, value]) =>
    (key === 'and' || key === 'or') && Array.isArray(value)
      ? value.some(hasConditions)
      : !!value && Object.keys(value).length > 0,
  )

/** Adds a condition that every result must match, in the shape the list's filter bar can read. */
function addToEveryGroup(where: Where, condition: Where): Where {
  if (!where.and && !where.or) {
    return { and: [where, condition] }
  }

  // `transformWhereQuery` does not normalise a list with siblings, so the filter stays whole.
  if (Object.keys(where).length > 1) {
    return { or: [{ and: [where, condition] }] }
  }

  const groups = transformWhereQuery(where).or ?? []

  return {
    // With the condition added, an empty group would match everything the condition does.
    or: groups
      .filter(hasConditions)
      .map((group) => ({ ...group, and: [...(group.and ?? []).filter(hasConditions), condition] })),
  }
}

const dayInMs = 24 * 60 * 60 * 1000

/** The wall clock in a time zone, as if it were UTC. The Swedish format is close to ISO 8601. */
function getLocalTime(instant: number, timeZone: string): number {
  const text = new Intl.DateTimeFormat('sv-SE', {
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    month: '2-digit',
    second: '2-digit',
    timeZone,
    year: 'numeric',
  }).format(instant)

  return Date.parse(`${text.replace(' ', 'T')}Z`)
}

/** The instant at which today, or the day `addDays` later, starts in a time zone. */
function getStartOfDay({
  addDays = 0,
  now,
  timeZone,
}: {
  addDays?: number
  now: Date
  timeZone: string
}): string {
  const today = Math.floor(getLocalTime(now.getTime(), timeZone) / dayInMs) * dayInMs
  const midnight = today + addDays * dayInMs
  const applyOffsetAt = (instant: number) => midnight - (getLocalTime(instant, timeZone) - instant)

  // The offset can differ between the two when the clocks change around that midnight.
  const first = applyOffsetAt(midnight)
  const second = applyOffsetAt(first)
  const [earliest, latest] = first < second ? [first, second] : [second, first]

  // The earlier one falls on the day before when the clocks skip midnight.
  return new Date(getLocalTime(earliest, timeZone) >= midnight ? earliest : latest).toISOString()
}

/** The date range of a counter, computed on every request so a saved layout never freezes it. */
function buildWindow({
  dateField,
  days,
  direction,
  now,
  timeZone,
}: {
  now: Date
  timeZone: string
} & Pick<ConfiguredCounter, 'dateField' | 'days' | 'direction'>): undefined | Where {
  const field = dateField || 'createdAt'
  const hasDays = typeof days === 'number' && days > 0

  if (direction === 'future') {
    return {
      [field]: {
        greater_than_equal: getStartOfDay({ now, timeZone }),
        ...(hasDays ? { less_than: getStartOfDay({ addDays: days, now, timeZone }) } : {}),
      },
    }
  }

  return hasDays
    ? { [field]: { greater_than: new Date(now.getTime() - days * dayInMs).toISOString() } }
    : undefined
}

/** The filter of one counter: the configured filter, the date window, or both. */
export function buildCounterQuery({
  dateField,
  days,
  direction,
  now = new Date(),
  timeZone = 'UTC',
  where,
}: {
  now?: Date
  /** Decides when today starts. */
  timeZone?: string
} & Pick<ConfiguredCounter, 'dateField' | 'days' | 'direction' | 'where'>): undefined | Where {
  const window = buildWindow({ dateField, days, direction, now, timeZone })

  if (where && window) {
    return hasConditions(where) ? addToEveryGroup(where, window) : window
  }

  return where ?? window
}

/** The list view, filtered the same way. Payload reads `where` as JSON from the address. */
export function listURL({
  adminRoute,
  collection,
  locale,
  where,
}: {
  adminRoute: string
  collection: string
  locale?: string
  where?: Where
}): string {
  const query = new URLSearchParams()

  if (locale) {
    query.set('locale', locale)
  }
  if (where) {
    query.set('where', JSON.stringify(where))
  }

  const search = query.toString()

  return formatAdminURL({
    adminRoute,
    path: `/collections/${collection}${search ? `?${search}` : ''}`,
  })
}
