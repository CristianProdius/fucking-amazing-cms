import type { CollectionConfig } from 'payload'

import { adminGroups } from '../adminGroups.js'

export const contactMessagesSlug = 'contact-messages'

export const ContactMessages: CollectionConfig = {
  slug: contactMessagesSlug,
  admin: {
    components: {
      Icon: '@payloadcms/ui#PeopleIcon',
    },
    defaultColumns: ['name', 'email', 'status', 'createdAt'],
    group: adminGroups.people,
    useAsTitle: 'name',
  },
  custom: {
    navBadge: { where: { status: { equals: 'new' } } },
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
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      index: true,
      label: { en: 'Status', ro: 'Stare' },
      options: [
        { label: { en: 'New', ro: 'Nou' }, value: 'new' },
        { label: { en: 'Read', ro: 'Citit' }, value: 'read' },
        { label: { en: 'Responded', ro: 'Răspuns trimis' }, value: 'responded' },
        { label: { en: 'Spam', ro: 'Spam' }, value: 'spam' },
      ],
      required: true,
    },
  ],
  labels: {
    plural: { en: 'Contact messages', ro: 'Mesaje de contact' },
    singular: { en: 'Contact message', ro: 'Mesaj de contact' },
  },
  versions: false,
}
