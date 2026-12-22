import type { Payload } from 'payload'

import path from 'path'
import { getFileByPath } from 'payload'
import { fileURLToPath } from 'url'

import { devUser } from '../credentials.js'
import { contactMessagesSlug } from './collections/ContactMessages.js'
import { documentsSlug } from './collections/Documents.js'
import { mediaSlug } from './collections/Media.js'
import { newsSlug } from './collections/News.js'
import { pagesSlug } from './collections/Pages.js'
import { usersSlug } from './collections/Users.js'
import { siteShellSlug } from './globals/SiteShell.js'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.resolve(dirname, '../uploads')

export const seed = async (payload: Payload): Promise<void> => {
  await payload.create({
    collection: usersSlug,
    data: { email: devUser.email, password: devUser.password, role: 'admin' },
    overrideAccess: true,
  })

  const image = await payload.create({
    collection: mediaSlug,
    data: { alt: 'Copii la un atelier senzorial' },
    file: await getFileByPath(path.resolve(uploadsDir, 'image.png')),
    locale: 'ro',
    overrideAccess: true,
  })

  await payload.create({
    collection: documentsSlug,
    data: { title: 'Raport anual 2025' },
    file: await getFileByPath(path.resolve(uploadsDir, 'test-pdf.pdf')),
    locale: 'ro',
    overrideAccess: true,
  })

  // Published in Romanian and English; Russian is missing on purpose.
  const page = await payload.create({
    collection: pagesSlug,
    data: {
      slug: 'despre-noi',
      _status: 'published',
      blocks: [{ blockType: 'hero', heading: 'Bine ați venit', image: image.id }],
      pageType: 'standard',
      title: 'Despre noi',
    },
    locale: 'ro',
    overrideAccess: true,
  })

  await payload.update({
    id: page.id,
    collection: pagesSlug,
    data: {
      _status: 'published',
      blocks: [{ blockType: 'hero', heading: 'Welcome', image: image.id }],
      title: 'About us',
    },
    locale: 'en',
    overrideAccess: true,
  })

  // Draft that exists only in Romanian.
  await payload.create({
    collection: newsSlug,
    data: {
      _status: 'draft',
      description: 'Un atelier pentru familii.',
      image: image.id,
      tags: ['atelier', 'familie'],
      title: 'Atelier senzorial',
    },
    locale: 'ro',
    overrideAccess: true,
  })

  await payload.create({
    collection: contactMessagesSlug,
    data: {
      name: 'Persoană de test',
      status: 'new',
      email: 'contact@example.com',
      message: 'Bună ziua, aș dori mai multe informații.',
    },
    overrideAccess: true,
  })

  await payload.updateGlobal({
    slug: siteShellSlug,
    data: {
      footerText: 'AudiViz',
      navLinks: [{ href: '/noutati', label: 'Noutăți' }],
    },
    locale: 'ro',
    overrideAccess: true,
  })
}
