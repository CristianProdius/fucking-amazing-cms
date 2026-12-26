import type { Where } from 'payload'

import * as qs from 'qs-esm'

/** The languages in which a document read with `locale: 'all'` is a draft. */
export function draftLocales(status: unknown, locales: string[]): string[] {
  if (!status || typeof status !== 'object') {
    return []
  }
  const perLocale = status as Record<string, unknown>
  return locales.filter((locale) => perLocale[locale] === 'draft')
}

/** The filter for drafts: any language of a localized status, or the single status. */
export function draftWhere(localized: boolean, locales: string[]): Where {
  if (!localized) {
    return { _status: { equals: 'draft' } }
  }
  return { or: locales.map((locale) => ({ [`_status.${locale}`]: { equals: 'draft' } })) }
}

/**
 * The query of a list view that shows only drafts. The list reads a localized status in its own
 * language, so the language goes in `locale`; the `or`/`and` nesting is what the filter bar edits.
 */
export function draftListQuery(locale?: string): string {
  return qs.stringify(
    { locale, where: { or: [{ and: [{ _status: { equals: 'draft' } }] }] } },
    { addQueryPrefix: true },
  )
}

/** The first filled text: the preferred language first, then the configured order. */
export function firstText(
  value: unknown,
  preferred: string | undefined,
  locales: string[],
): string | undefined {
  if (typeof value === 'string') {
    return value || undefined
  }
  if (!value || typeof value !== 'object') {
    return undefined
  }
  const texts = value as Record<string, unknown>
  for (const locale of [preferred, ...locales]) {
    const text = locale && texts[locale]
    if (typeof text === 'string' && text) {
      return text
    }
  }
  return undefined
}

/** The editor's name when the document carries one: a text field, or a populated user. */
export function editorOf(doc: Record<string, unknown>): string | undefined {
  if (typeof doc.updatedByName === 'string' && doc.updatedByName) {
    return doc.updatedByName
  }
  let user = doc.updatedBy
  // Payload's own `updatedBy` is polymorphic: `{ relationTo, value }`.
  if (user && typeof user === 'object' && 'relationTo' in user && 'value' in user) {
    user = user.value
  }
  if (!user || typeof user !== 'object') {
    return undefined
  }
  const { name, email } = user as { email?: unknown; name?: unknown }
  return [name, email].find((text): text is string => typeof text === 'string' && text !== '')
}
