import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

import { AdminUrlUtil } from '../__helpers/shared/adminUrlUtil.js'
import { POLL_TOPASS_TIMEOUT, TEST_TIMEOUT_LONG } from '../playwright.config.js'
import { pagesSlug } from './collections/Pages.js'
import { openAdmin } from './openAdmin.js'

test.describe('Command palette', () => {
  let page: Page
  let serverURL: string
  let url: AdminUrlUtil

  test.beforeAll(async ({ browser }, testInfo) => {
    testInfo.setTimeout(TEST_TIMEOUT_LONG)
    ;({ page, serverURL } = await openAdmin({ name: 'palette', browser }))
    url = new AdminUrlUtil(serverURL, pagesSlug)
  })

  test('should group the command palette like the nav', async () => {
    await page.goto(url.admin)
    await expect(async () => {
      // Playwright's Desktop Chrome has a Windows user agent, so the shortcut is Ctrl on every OS.
      await page.keyboard.press('Control+k')
      await expect(page.locator('.cmd-palette__inner')).toBeVisible({ timeout: 1000 })
    }).toPass({ timeout: POLL_TOPASS_TIMEOUT })

    await expect(page.locator('.cmd-palette__group-label')).toHaveText([
      'Website',
      'Blog',
      'Media & Documents',
      'People & Leads',
      'Settings',
    ])

    await page.keyboard.press('Escape')
    await expect(page.locator('.cmd-palette__inner')).toBeHidden()
  })
})
