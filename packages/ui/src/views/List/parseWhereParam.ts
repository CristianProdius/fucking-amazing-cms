import type { Where } from 'payload'

/**
 * The list view's address holds `where` either as `where[field][operator]=value`, which arrives
 * here parsed, or as JSON, like the REST API accepts. Text that is not a filter is ignored.
 */
export function parseWhereParam(where: string | undefined | Where): undefined | Where {
  if (typeof where !== 'string') {
    return where
  }

  try {
    const parsed: unknown = JSON.parse(where)

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Where)
      : undefined
  } catch {
    return undefined
  }
}
