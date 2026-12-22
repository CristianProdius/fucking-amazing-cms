import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

import { openNav } from '../__helpers/e2e/toggleNav.js'
import { AdminUrlUtil } from '../__helpers/shared/adminUrlUtil.js'
import { TEST_TIMEOUT_LONG } from '../playwright.config.js'
import { contactMessagesSlug } from './collections/ContactMessages.js'
import { pagesSlug } from './collections/Pages.js'
import { openAdmin } from './openAdmin.js'

test.describe('Nav', () => {
  let page: Page
  let serverURL: string
  let url: AdminUrlUtil

  test.beforeAll(async ({ browser }, testInfo) => {
    testInfo.setTimeout(TEST_TIMEOUT_LONG)
    ;({ page, serverURL } = await openAdmin({ name: 'nav', browser }))
    url = new AdminUrlUtil(serverURL, pagesSlug)
  })

  test('should show an icon on every nav link and the number of new contact messages', async () => {
    await page.goto(url.admin)
    await openNav(page)

    const links = page.locator('.nav__link')
    await expect(links).toHaveCount(7)
    await expect(page.locator('.nav__link .nav__link-icon svg')).toHaveCount(7)

    const messages = page.locator(`#nav-${contactMessagesSlug}`)
    await expect(messages.locator('.nav__link-badge')).toContainText('1')
    await expect(messages).toHaveAccessibleName('Contact messages New: 1')
    await expect(page.locator('.nav__link-badge')).toHaveCount(1)
  })
})
