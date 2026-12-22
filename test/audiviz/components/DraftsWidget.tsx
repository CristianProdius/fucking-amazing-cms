import type { WidgetServerProps } from 'payload'

import { newsSlug } from '../collections/News.js'

/** Proves what the AudiViz dashboard relies on: a server widget with the `card` class. */
export async function DraftsWidget({ req }: WidgetServerProps) {
  const { totalDocs } = await req.payload.count({
    collection: newsSlug,
    overrideAccess: false,
    user: req.user,
  })

  return (
    <section className="card audiviz-drafts-widget">
      <h2>{req.i18n.language === 'ro' ? 'Ciorne de publicat' : 'Drafts to publish'}</h2>
      <p>{totalDocs}</p>
    </section>
  )
}
