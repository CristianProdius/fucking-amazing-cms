import type { CollectionConfig } from 'payload'

import { adminGroups } from '../adminGroups.js'
import { mediaSlug } from './Media.js'

export const pagesSlug = 'pages'

export const Pages: CollectionConfig = {
  slug: pagesSlug,
  admin: {
    components: {
      Description: '/components/LocaleChips.js#LocaleChips',
    },
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: adminGroups.website,
    livePreview: {
      openByDefault: true,
      // Any page of the same server will do: the tests only look at the layout.
      url: '/api/access',
    },
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', ro: 'Titlu' },
      localized: true,
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      admin: { position: 'sidebar' },
      label: { en: 'Web address', ro: 'Adresă web' },
      required: true,
      unique: true,
    },
    {
      name: 'pageType',
      type: 'select',
      admin: { position: 'sidebar' },
      defaultValue: 'standard',
      label: { en: 'Page type', ro: 'Tip de pagină' },
      options: [
        { label: { en: 'Standard page', ro: 'Pagină standard' }, value: 'standard' },
        { label: { en: 'Homepage', ro: 'Pagina principală' }, value: 'homepage' },
      ],
      required: true,
    },
    {
      name: 'blocks',
      type: 'blocks',
      blocks: [
        {
          slug: 'hero',
          fields: [
            {
              name: 'heading',
              type: 'text',
              label: { en: 'Heading', ro: 'Titlu' },
              required: true,
            },
            {
              name: 'subheading',
              type: 'textarea',
              label: { en: 'Subheading', ro: 'Subtitlu' },
            },
            {
              name: 'image',
              type: 'upload',
              label: { en: 'Image', ro: 'Imagine' },
              relationTo: mediaSlug,
            },
          ],
          labels: {
            plural: { en: 'Heroes', ro: 'Secțiuni principale' },
            singular: { en: 'Hero', ro: 'Secțiune principală' },
          },
        },
        {
          slug: 'richText',
          fields: [
            {
              name: 'content',
              type: 'richText',
              label: { en: 'Content', ro: 'Conținut' },
              required: true,
            },
          ],
          labels: {
            plural: { en: 'Text sections', ro: 'Secțiuni de text' },
            singular: { en: 'Text section', ro: 'Secțiune de text' },
          },
        },
      ],
      label: { en: 'Sections', ro: 'Secțiuni' },
      labels: {
        plural: { en: 'Sections', ro: 'Secțiuni' },
        singular: { en: 'Section', ro: 'Secțiune' },
      },
      // Same as the AudiViz CMS: every locale has its own list of blocks.
      localized: true,
    },
  ],
  labels: {
    plural: { en: 'Pages', ro: 'Pagini' },
    singular: { en: 'Page', ro: 'Pagină' },
  },
  versions: {
    drafts: {
      autosave: { interval: 1000 },
    },
  },
}
