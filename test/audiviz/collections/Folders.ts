import type { CollectionConfig } from 'payload'

export const foldersSlug = 'folders'

/**
 * The AudiViz app has no folders. This collection only tests the empty hierarchy table, so it
 * stays out of the nav.
 */
export const Folders: CollectionConfig = {
  slug: foldersSlug,
  admin: {
    group: false,
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: { en: 'Name', ro: 'Nume' },
      required: true,
    },
  ],
  folders: true,
  labels: {
    plural: { en: 'Folders', ro: 'Dosare' },
    singular: { en: 'Folder', ro: 'Dosar' },
  },
  versions: false,
}
