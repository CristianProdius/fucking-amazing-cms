'use client'
import React, { createContext, use, useEffect, useMemo, useState } from 'react'

import type { LocaleStatuses } from '../../utilities/getLocaleStatuses.js'

import { getLocaleStatus } from '../../utilities/getLocaleStatus.js'
import { useDocumentInfo } from '../DocumentInfo/index.js'
import { useLocale } from '../Locale/index.js'

const LocaleStatusesContext = createContext<LocaleStatuses | null>(null)
const SetLocaleStatusesContext = createContext<(statuses: LocaleStatuses | null) => void>(() => {})

/** Sits above the app header, so the language switcher can show the state of the open document. */
export const LocaleStatusesProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [statuses, setStatuses] = useState<LocaleStatuses | null>(null)

  return (
    <SetLocaleStatusesContext value={setStatuses}>
      <LocaleStatusesContext value={statuses}>{children}</LocaleStatusesContext>
    </SetLocaleStatusesContext>
  )
}

/** The state of every content language of the open document, or `null` outside a document. */
export const useLocaleStatuses = (): LocaleStatuses | null => use(LocaleStatusesContext)

/**
 * Passes the statuses of the open document to the provider. The server counts every locale when
 * the page loads. The current locale is counted again here after each save.
 */
export const HydrateLocaleStatuses: React.FC<{ statuses: LocaleStatuses | null }> = ({
  statuses,
}) => {
  const setStatuses = use(SetLocaleStatusesContext)
  const { data, docConfig, hasPublishedDoc, unpublishedVersionCount } = useDocumentInfo()
  const locale = useLocale()?.code
  const hasDrafts = Boolean(docConfig?.versions?.drafts)

  const currentStatuses = useMemo(() => {
    const currentStatus =
      statuses &&
      locale &&
      docConfig &&
      getLocaleStatus({
        data,
        fields: docConfig.fields,
        publishState: !hasDrafts
          ? undefined
          : !hasPublishedDoc
            ? 'draft'
            : unpublishedVersionCount > 0
              ? 'changed'
              : 'published',
      })

    return currentStatus ? { ...statuses, [locale]: currentStatus } : statuses
  }, [data, docConfig, hasDrafts, hasPublishedDoc, locale, statuses, unpublishedVersionCount])

  useEffect(() => {
    setStatuses(currentStatuses)
  }, [currentStatuses, setStatuses])

  useEffect(() => () => setStatuses(null), [setStatuses])

  return null
}
