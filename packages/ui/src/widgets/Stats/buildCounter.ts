import type { Where } from 'payload'

import { formatAdminURL } from 'payload/shared'

export type ConfiguredCounter = {
  days?: number
  label?: string
  link?: boolean
  locale?: string
  /** Named like this because `QueryPresetsWhereField` reads the collection from this sibling. */
  relatedCollection?: string
  where?: Where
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
    return { and: [where, window] }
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
