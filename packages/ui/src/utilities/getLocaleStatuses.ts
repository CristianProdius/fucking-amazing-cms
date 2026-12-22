import type {
  Data,
  PayloadRequest,
  SanitizedCollectionConfig,
  SanitizedGlobalConfig,
} from 'payload'

import { isolateObjectProperty, logError } from 'payload'
import { hasDraftsEnabled } from 'payload/shared'

import type { LocaleStatus } from './getLocaleStatus.js'

import { getLocaleStatus } from './getLocaleStatus.js'

export type LocaleStatuses = Record<string, LocaleStatus>

/**
 * Reads a document in every locale and says how far each one is.
 * Returns `null` when there is nothing to show: no localization, no saved document, no localized
 * fields, or no read access.
 */
export async function getLocaleStatuses({
  id,
  collectionConfig,
  globalConfig,
  req,
}: {
  collectionConfig?: SanitizedCollectionConfig
  globalConfig?: SanitizedGlobalConfig
  id?: number | string
  req: PayloadRequest
}): Promise<LocaleStatuses | null> {
  const { localization } = req.payload.config
  const entityConfig = collectionConfig ?? globalConfig

  if (!localization || !entityConfig || (collectionConfig && !id)) {
    return null
  }

  const draftsEnabled = hasDraftsEnabled(entityConfig)

  const read = async (draft: boolean): Promise<Data> => {
    const options = {
      depth: 0,
      draft,
      locale: 'all' as const,
      overrideAccess: false,
      // These reads run beside others, so they must not share a transaction.
      req: req.transactionID ? req : isolateObjectProperty(req, 'transactionID'),
      user: req.user,
    }

    return collectionConfig
      ? req.payload.findByID({ ...options, id, collection: collectionConfig.slug, trash: true })
      : req.payload.findGlobal({ ...options, slug: globalConfig.slug })
  }

  try {
    const [latest, main] = await Promise.all([
      read(draftsEnabled),
      draftsEnabled ? read(false) : undefined,
    ])

    const statuses: LocaleStatuses = {}

    for (const locale of localization.localeCodes) {
      const isPublished = main?._status?.[locale] === 'published'
      const isLatestPublished = latest._status?.[locale] === 'published'

      const status = getLocaleStatus({
        data: latest,
        fields: entityConfig.fields,
        locale,
        publishState: !draftsEnabled
          ? undefined
          : !isPublished
            ? 'draft'
            : isLatestPublished
              ? 'published'
              : 'changed',
      })

      if (!status) {
        return null
      }

      statuses[locale] = status
    }

    return statuses
  } catch (err) {
    // The editor must open even when the overview fails.
    logError({ err, payload: req.payload })

    return null
  }
}
