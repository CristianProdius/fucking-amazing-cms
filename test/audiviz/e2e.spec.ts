import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'
import * as path from 'path'
import { fileURLToPath } from 'url'

import { login } from '../__helpers/e2e/auth/login.js'
import { openNav } from '../__helpers/e2e/toggleNav.js'
import { AdminUrlUtil } from '../__helpers/shared/adminUrlUtil.js'
import { initPayloadE2ENoConfig } from '../__helpers/shared/initPayloadE2ENoConfig.js'
import { initPage } from '../__setup/e2e/initPage.js'
import { TEST_TIMEOUT_LONG } from '../playwright.config.js'
import { pagesSlug } from './collections/Pages.js'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

test.describe('AudiViz admin', () => {
  let page: Page
  let serverURL: string
  let url: AdminUrlUtil

  test.beforeAll(async ({ browser }, testInfo) => {
    testInfo.setTimeout(TEST_TIMEOUT_LONG)

    ;({ serverURL } = await initPayloadE2ENoConfig({ dirname }))
    url = new AdminUrlUtil(serverURL, pagesSlug)

    const context = await browser.newContext({ locale: 'en-US' })
    ;({ page } = await initPage({ context, noAutoLogin: true, serverURL }))

    await login({ page, serverURL })
  })

  test('should show the nav groups in Romanian after switching the admin language', async () => {
    await page.goto(url.admin)
    await openNav(page)

    const groupLabels = page.locator('.nav-group__label')
    await expect(groupLabels).toHaveText([
      'Website',
      'Blog',
      'Media & Documents',
      'People & Leads',
      'Settings',
    ])

    await page.goto(url.account)
    await page.locator('.payload-settings__language .react-select').click()
    await page.locator('.rs__option', { hasText: 'Română' }).click()

    // The field label changes once the page has re-rendered in the new language.
    await expect(page.locator('.payload-settings__language')).toContainText('Limba')

    await page.goto(url.admin)
    await openNav(page)

    await expect(groupLabels).toHaveText([
      'Site web',
      'Blog',
      'Media și documente',
      'Persoane și contacte',
      'Setări',
    ])
  })
})
