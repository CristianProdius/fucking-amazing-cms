import type { CollectionConfig } from 'payload'

import { fileURLToPath } from 'node:url'
import path from 'path'

import { adminGroups } from '../adminGroups.js'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const mediaSlug = 'media'

// Image sizes live on sharpTransformer in ../config.ts: Payload 4 rejects `imageSizes` here.
export const Media: CollectionConfig = {
  slug: mediaSlug,
  access: {
    read: () => true,
  },
  admin: {
    components: {
      views: {
        list: {
          NoResults: '/components/EmptyMedia.js#EmptyMedia',
        },
      },
    },
    group: adminGroups.media,
    useAsTitle: 'alt',
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: { en: 'Alternative text', ro: 'Text alternativ' },
      localized: true,
      required: true,
    },
    {
      name: 'articles',
      type: 'join',
      collection: 'news',
      label: { en: 'Articles with this image', ro: 'Articole cu această imagine' },
      on: 'image',
    },
  ],
  labels: {
    plural: { en: 'Images', ro: 'Imagini' },
    singular: { en: 'Image', ro: 'Imagine' },
  },
  upload: {
    adminThumbnail: 'thumbnail',
    mimeTypes: ['image/*'],
    staticDir: path.resolve(dirname, '../media'),
  },
  versions: false,
}
