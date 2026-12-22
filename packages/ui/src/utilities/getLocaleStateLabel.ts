import type { TFunction } from '@payloadcms/translations'

import type { LocaleStatus } from './getLocaleStatus.js'

type StateKey =
  | 'localization:stateComplete'
  | 'localization:stateDraft'
  | 'localization:stateIncomplete'
  | 'localization:stateMissing'
  | 'version:changed'
  | 'version:published'

/** The words for a language state, for example "Incomplete 3/5". */
export function getLocaleStateLabel({
  status: { filled, required, state },
  t,
}: {
  status: LocaleStatus
  /** Only the keys used here, so the server and the client `t` both fit. */
  t: TFunction<StateKey>
}): string {
  switch (state) {
    case 'changed':
      return t('version:changed')
    case 'complete':
      return t('localization:stateComplete')
    case 'draft':
      return t('localization:stateDraft')
    case 'incomplete':
      return t('localization:stateIncomplete', { filled, required })
    case 'missing':
      return t('localization:stateMissing')
    case 'published':
      return t('version:published')
  }
}
