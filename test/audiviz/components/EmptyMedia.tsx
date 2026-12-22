import type { NoResultsServerProps } from 'payload'

import { NoListResults } from '@payloadcms/ui'

/** Proves that a collection can replace its empty list and still offer the create button. */
export function EmptyMedia({ i18n, newDocumentURL }: NoResultsServerProps) {
  const isRomanian = i18n.language === 'ro'

  return (
    <NoListResults
      Actions={
        newDocumentURL
          ? [
              <a href={newDocumentURL} key="create">
                {isRomanian ? 'Încărcați o imagine' : 'Upload an image'}
              </a>,
            ]
          : undefined
      }
      title={isRomanian ? 'Nu există încă imagini' : 'No images yet'}
      withMargin
    />
  )
}
