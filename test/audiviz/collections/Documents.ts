import type { CollectionConfig } from 'payload'

import { fileURLToPath } from 'node:url'
import path from 'path'

import { adminGroups } from '../adminGroups.js'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const documentsSlug = 'documents'

export const Documents: CollectionConfig = {
  slug: documentsSlug,
  admin: {
    defaultColumns: ['title', 'filename', 'filesize', 'updatedAt'],
    group: adminGroups.media,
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
      name: 'summary',
      type: 'textarea',
      label: { en: 'Summary', ro: 'Rezumat' },
      localized: true,
    },
  ],
  labels: {
    plural: { en: 'Documents', ro: 'Documente' },
    singular: { en: 'Document', ro: 'Document' },
  },
  upload: {
    mimeTypes: ['application/pdf'],
    staticDir: path.resolve(dirname, '../documents'),
  },
  versions: false,
}
