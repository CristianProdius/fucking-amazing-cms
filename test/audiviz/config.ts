import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { sharpTransformer } from '@payloadcms/transformer-sharp'
import { fileURLToPath } from 'node:url'
import path from 'path'
import { en } from 'payload/i18n/en'
import { ro } from 'payload/i18n/ro'
import sharp from 'sharp'

import { buildConfigWithDefaults } from '../buildConfigWithDefaults.js'
import { devUser } from '../credentials.js'
import { ContactMessages } from './collections/ContactMessages.js'
import { Documents } from './collections/Documents.js'
import { Folders } from './collections/Folders.js'
import { Media, mediaSlug } from './collections/Media.js'
import { News } from './collections/News.js'
import { Pages } from './collections/Pages.js'
import { Users, usersSlug } from './collections/Users.js'
import { SiteShell } from './globals/SiteShell.js'
import { seed } from './seed.js'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfigWithDefaults({
  suite: 'audiviz',
  // The MCP plugin adds its own nav entries, which would hide the five groups under test.
  disableMCP: true,
  config: {
    admin: {
      autoLogin: {
        email: devUser.email,
        password: devUser.password,
        prefillOnly: true,
      },
      dashboard: {
        defaultLayout: [{ widgetSlug: 'drafts', width: 'medium' }],
        widgets: [{ slug: 'drafts', Component: '/components/DraftsWidget.js#DraftsWidget' }],
      },
      importMap: {
        baseDir: path.resolve(dirname),
      },
      user: usersSlug,
    },
    // The nav shows groups in the order they first appear here.
    collections: [Pages, News, Media, Documents, ContactMessages, Users, Folders],
    editor: lexicalEditor({}),
    globals: [SiteShell],
    i18n: {
      fallbackLanguage: 'ro',
      supportedLanguages: { en, ro },
    },
    localization: {
      defaultLocale: 'ro',
      fallback: true,
      locales: [
        { code: 'ro', label: { en: 'Romanian', ro: 'Română' } },
        { code: 'ru', label: { en: 'Russian', ro: 'Rusă' } },
        { code: 'en', label: { en: 'English', ro: 'Engleză' } },
      ],
    },
    typescript: {
      outputFile: path.resolve(dirname, 'payload-types.ts'),
    },
    upload: {
      transformers: [
        sharpTransformer({
          collections: {
            [mediaSlug]: {
              // The image sizes of the AudiViz CMS.
              variants: [
                { name: 'thumbnail', height: 300, position: 'centre', width: 400 },
                { name: 'card', height: 512, position: 'centre', width: 768 },
                { name: 'hero', height: 1080, position: 'centre', width: 1920 },
              ],
            },
          },
          sharp,
        }),
      ],
    },
  },
  seed,
})
