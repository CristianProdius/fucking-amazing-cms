import type { ClientField, Data, Field } from 'payload'

import { fieldAffectsData, tabHasName } from 'payload/shared'

export type LocaleState = 'changed' | 'complete' | 'draft' | 'incomplete' | 'missing' | 'published'

export type LocaleStatus = {
  /** Required localized fields that have a value. */
  filled: number
  /** All required localized fields. */
  required: number
  state: LocaleState
}

type LocalizedField = { isRequired: boolean; value: unknown }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isFilled = (value: unknown): boolean =>
  value !== null &&
  value !== undefined &&
  value !== '' &&
  value !== false &&
  !(Array.isArray(value) && value.length === 0)

/**
 * Lists the localized fields of a document with the value of one locale. Looks inside rows,
 * collapsibles, groups and tabs. Fields inside arrays and blocks are not counted: their number
 * depends on the rows, so a total would change while the editor works.
 */
const getLocalizedFields = ({
  data,
  fields,
  locale,
}: {
  data: Data | undefined
  fields: (ClientField | Field)[]
  /** Set when `data` holds every locale. Leave out when it holds the values of one locale. */
  locale?: string
}): LocalizedField[] =>
  fields.flatMap((field): LocalizedField[] => {
    if (field.type === 'tabs') {
      return field.tabs.flatMap((tab) => {
        const tabData = tabHasName(tab) ? data?.[tab.name] : data

        return getLocalizedFields({
          data: isRecord(tabData) ? tabData : undefined,
          fields: tab.fields,
          locale,
        })
      })
    }

    if (!fieldAffectsData(field)) {
      return 'fields' in field ? getLocalizedFields({ data, fields: field.fields, locale }) : []
    }

    // Payload adds this field and fills it in for every locale, so it says nothing about content.
    if (field.name === '_status') {
      return []
    }

    const value: unknown = data?.[field.name]

    if ('localized' in field && field.localized) {
      return [
        {
          isRequired: 'required' in field && Boolean(field.required),
          value: locale && isRecord(value) ? value[locale] : locale ? undefined : value,
        },
      ]
    }

    if (field.type === 'group') {
      return getLocalizedFields({
        data: isRecord(value) ? value : undefined,
        fields: field.fields,
        locale,
      })
    }

    return []
  })

/**
 * Says how far one locale of a document is. Returns `null` when the document has no localized
 * fields. Missing content comes first, because a published document can still lack a translation.
 */
export function getLocaleStatus({
  data,
  fields,
  locale,
  publishState,
}: {
  data: Data | undefined
  fields: (ClientField | Field)[]
  /** Set when `data` holds every locale. Leave out when it holds the values of one locale. */
  locale?: string
  /** Leave out for documents without drafts. */
  publishState?: 'changed' | 'draft' | 'published'
}): LocaleStatus | null {
  const localizedFields = getLocalizedFields({ data, fields, locale })

  if (localizedFields.length === 0) {
    return null
  }

  const requiredFields = localizedFields.filter(({ isRequired }) => isRequired)
  const filled = requiredFields.filter(({ value }) => isFilled(value)).length
  const required = requiredFields.length

  if (!localizedFields.some(({ value }) => isFilled(value))) {
    return { filled, required, state: 'missing' }
  }

  if (filled < required) {
    return { filled, required, state: 'incomplete' }
  }

  return { filled, required, state: publishState ?? 'complete' }
}
