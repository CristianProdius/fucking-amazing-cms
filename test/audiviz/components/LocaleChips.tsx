'use client'
import { getLocaleStateLabel, useLocaleStatuses, useTranslation } from '@payloadcms/ui'

/** Proves that `admin.components.Description` can show the languages under the title. */
export function LocaleChips() {
  const { t } = useTranslation()
  const statuses = useLocaleStatuses()

  // The list view renders the same component, without an open document.
  if (!statuses) {
    return null
  }

  return (
    <ul className="audiviz-locale-chips">
      {Object.entries(statuses).map(([locale, status]) => (
        <li key={locale}>{`${locale.toUpperCase()}: ${getLocaleStateLabel({ status, t })}`}</li>
      ))}
    </ul>
  )
}
