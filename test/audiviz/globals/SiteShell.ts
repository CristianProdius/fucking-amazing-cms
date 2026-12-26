import type { GlobalConfig } from 'payload'

import { adminGroups } from '../adminGroups.js'

export const siteShellSlug = 'site-shell'

export const SiteShell: GlobalConfig = {
  slug: siteShellSlug,
  admin: {
    group: adminGroups.website,
  },
  fields: [
    {
      name: 'navLinks',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          label: { en: 'Label', ro: 'Etichetă' },
          localized: true,
          required: true,
        },
        {
          name: 'href',
          type: 'text',
          label: { en: 'Link', ro: 'Legătură' },
          required: true,
        },
      ],
      label: { en: 'Menu links', ro: 'Linkuri din meniu' },
    },
    {
      name: 'footerText',
      type: 'textarea',
      label: { en: 'Footer text', ro: 'Text din subsol' },
      localized: true,
    },
  ],
  label: { en: 'Header & footer', ro: 'Antet și subsol' },
  versions: { drafts: true },
}
