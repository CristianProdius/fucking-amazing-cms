import type { CollectionConfig } from 'payload'

import { adminGroups } from '../adminGroups.js'

export const usersSlug = 'users'

export const Users: CollectionConfig = {
  slug: usersSlug,
  admin: {
    group: adminGroups.settings,
    useAsTitle: 'email',
  },
  auth: true,
  fields: [
    {
      name: 'role',
      type: 'select',
      defaultValue: 'editor',
      label: { en: 'Role', ro: 'Rol' },
      options: [
        { label: { en: 'Admin', ro: 'Administrator' }, value: 'admin' },
        { label: { en: 'Editor', ro: 'Editor' }, value: 'editor' },
      ],
      required: true,
    },
  ],
  labels: {
    plural: { en: 'Users', ro: 'Utilizatori' },
    singular: { en: 'User', ro: 'Utilizator' },
  },
  versions: false,
}
