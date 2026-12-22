import type { CollectionConfig } from 'payload'

import { adminGroups } from '../adminGroups.js'

export const contactMessagesSlug = 'contact-messages'

export const ContactMessages: CollectionConfig = {
  slug: contactMessagesSlug,
  admin: {
    defaultColumns: ['name', 'email', 'createdAt'],
    group: adminGroups.people,
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: { en: 'Name', ro: 'Nume' },
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      label: { en: 'Email', ro: 'E-mail' },
      required: true,
    },
    {
      name: 'message',
      type: 'textarea',
      label: { en: 'Message', ro: 'Mesaj' },
      required: true,
    },
  ],
  labels: {
    plural: { en: 'Contact messages', ro: 'Mesaje de contact' },
    singular: { en: 'Contact message', ro: 'Mesaj de contact' },
  },
  versions: false,
}
