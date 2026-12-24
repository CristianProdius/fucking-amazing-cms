import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

import { AdminUrlUtil } from '../__helpers/shared/adminUrlUtil.js'
import { TEST_TIMEOUT_LONG } from '../playwright.config.js'
import { newsSlug } from './collections/News.js'
import { openAdmin } from './openAdmin.js'

test.describe('Schedule drawer', () => {
  let page: Page
  let editURL: string

  test.beforeAll(async ({ browser }, testInfo) => {
    testInfo.setTimeout(TEST_TIMEOUT_LONG)
    const admin = await openAdmin({ name: 'schedule', browser })
    page = admin.page
    const created = await page.request.post(`${admin.serverURL}/api/${newsSlug}?locale=ro`, {
      data: { _status: 'published', description: 'Text', title: 'Atelier' },
    })
    const { doc } = await created.json()
    editURL = new AdminUrlUtil(admin.serverURL, newsSlug).edit(doc.id)
  })

  test('should start with the open locale, also to withdraw a document', async () => {
    await page.goto(`${editURL}?locale=ru`)
    await page.locator('#schedule-publish-button').click()

    const drawer = page.locator('.schedule-publish')
    const locale = drawer.locator('.react-select:not(.timezone-picker)')
    await expect(locale).toContainText('Russian')

    await drawer.getByText('Draft', { exact: true }).click()
    await expect(locale).toContainText('Russian')

    await locale.click()
    await expect(page.getByRole('option', { name: 'All locales' })).toBeVisible()
  })
})
