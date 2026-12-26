import type { WidgetServerProps } from 'payload'

import { contactMessagesSlug } from '../collections/ContactMessages.js'

/** Proves what the AudiViz dashboard relies on: a server widget of our own with the `card` class. */
export async function NewMessagesWidget({ req }: WidgetServerProps) {
  const { totalDocs } = await req.payload.count({
    collection: contactMessagesSlug,
    overrideAccess: false,
    user: req.user,
    where: { status: { equals: 'new' } },
  })

  return (
    <section className="card audiviz-new-messages-widget">
      <h2>{req.i18n.language === 'ro' ? 'Mesaje noi' : 'New messages'}</h2>
      <p>{totalDocs}</p>
    </section>
  )
}
