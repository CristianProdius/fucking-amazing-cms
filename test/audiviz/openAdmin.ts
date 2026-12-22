import type { Browser, Page } from '@playwright/test'

import { expect } from '@playwright/test'
import path from 'path'
import { fileURLToPath } from 'url'

import { login } from '../__helpers/e2e/auth/login.js'
import { initPayloadE2ENoConfig } from '../__helpers/shared/initPayloadE2ENoConfig.js'
import { initPage } from '../__setup/e2e/initPage.js'
import { devUser } from '../credentials.js'
import { POLL_TOPASS_TIMEOUT } from '../playwright.config.js'
import { pagesSlug } from './collections/Pages.js'
import { usersSlug } from './collections/Users.js'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Logs in as an admin of its own. All e2e files of this folder run at the same time on one server
 * and one database, and Payload stores the language and the preview choice per user.
 */
export const openAdmin = async ({
  name,
  browser,
}: {
  browser: Browser
  /** Unique per spec file. */
  name: string
}): Promise<{ page: Page; serverURL: string }> => {
  const { serverURL } = await initPayloadE2ENoConfig({ dirname })
  const data = { email: `${name}@example.com`, password: devUser.password, role: 'admin' }

  const seedContext = await browser.newContext()
  // Try again until the new user can log in. The files log in as the seeded user at the same moment,
  // and one login can drop the session of another. After a failed test Playwright runs this again,
  // and then the user exists already.
  await expect(async () => {
    await seedContext.request.post(`${serverURL}/api/${usersSlug}/login`, {
      data: { email: devUser.email, password: devUser.password },
    })
    await seedContext.request.post(`${serverURL}/api/${usersSlug}`, { data })
    const loggedIn = await seedContext.request.post(`${serverURL}/api/${usersSlug}/login`, {
      data: { email: data.email, password: data.password },
    })
    expect(loggedIn.ok()).toBe(true)
  }).toPass({ timeout: POLL_TOPASS_TIMEOUT })
  await seedContext.close()

  const context = await browser.newContext({ locale: 'en-US' })
  const { page } = await initPage({ context, noAutoLogin: true, serverURL })
  await login({ data, page, serverURL })

  return { page, serverURL }
}

/** Creates a page that is published in Romanian and English and missing in Russian. */
export const createTestPage = async ({
  page,
  serverURL,
  slug,
}: {
  page: Page
  serverURL: string
  slug: string
}): Promise<number | string> => {
  const base = `${serverURL}/api/${pagesSlug}`
  const created = await page.request.post(`${base}?locale=ro`, {
    data: {
      slug: `${slug}-${Date.now()}`,
      _status: 'published',
      pageType: 'standard',
      title: 'Despre noi',
    },
  })
  const { doc } = await created.json()
  const translated = await page.request.patch(`${base}/${doc.id}?locale=en`, {
    data: { _status: 'published', title: 'About us' },
  })
  expect(translated.ok()).toBe(true)

  return doc.id
}
