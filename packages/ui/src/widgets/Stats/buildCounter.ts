import type { Where } from 'payload'

import { formatAdminURL, transformWhereQuery } from 'payload/shared'

export type ConfiguredCounter = {
  days?: number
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

/** The filter of one counter: the configured filter, the last-N-days window, or both. */
export function buildCounterQuery({
  days,
  now = new Date(),
  where,
}: {
  days?: number
  now?: Date
  where?: Where
}): undefined | Where {
  const window: undefined | Where =
    typeof days === 'number' && days > 0
      ? {
          createdAt: {
            greater_than: new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString(),
          },
        }
      : undefined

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
