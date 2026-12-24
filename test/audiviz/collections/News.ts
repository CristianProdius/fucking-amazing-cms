import type { CollectionConfig } from 'payload'

import { adminGroups } from '../adminGroups.js'
import { mediaSlug } from './Media.js'

export const newsSlug = 'news'

export const News: CollectionConfig = {
  slug: newsSlug,
  admin: {
    defaultColumns: ['title', 'tags', '_status', 'updatedAt'],
    group: adminGroups.blog,
    useAsTitle: 'title',
  },
  fields: [
    {
      name: '_status',
      type: 'select',
      admin: {
        components: {
          Cell: '/components/StatusChipCell.js#StatusChipCell',
        },
      },
      label: { en: 'Status', ro: 'Stare' },
      options: [],
    },
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', ro: 'Titlu' },
      localized: true,
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
      label: { en: 'Description', ro: 'Descriere' },
      localized: true,
      required: true,
    },
    {
      name: 'content',
      type: 'richText',
      label: { en: 'Content', ro: 'Conținut' },
      localized: true,
    },
    {
      name: 'image',
      type: 'upload',
      label: { en: 'Image', ro: 'Imagine' },
      relationTo: mediaSlug,
    },
    {
      name: 'tags',
      type: 'select',
      hasMany: true,
      label: { en: 'Tags', ro: 'Etichete' },
      options: [
        { label: { en: 'Event', ro: 'Eveniment' }, value: 'eveniment' },
        { label: { en: 'Workshop', ro: 'Atelier' }, value: 'atelier' },
        { label: { en: 'Family', ro: 'Familie' }, value: 'familie' },
        { label: { en: 'Sensory', ro: 'Senzorial' }, value: 'senzorial' },
        { label: { en: 'Education', ro: 'Educație' }, value: 'educatie' },
      ],
    },
  ],
  labels: {
    plural: { en: 'Articles', ro: 'Articole' },
    singular: { en: 'Article', ro: 'Articol' },
  },
  versions: {
    drafts: {
      autosave: { interval: 1000 },
      schedulePublish: true,
    },
  },
}
