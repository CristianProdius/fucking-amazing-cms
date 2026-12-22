import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

import { AdminUrlUtil } from '../__helpers/shared/adminUrlUtil.js'
import { TEST_TIMEOUT_LONG } from '../playwright.config.js'
import { pagesSlug } from './collections/Pages.js'
import { createTestPage, openAdmin } from './openAdmin.js'

test.describe('Autosave', () => {
  let page: Page
  let serverURL: string
  let editURL: string

  test.beforeAll(async ({ browser }, testInfo) => {
    testInfo.setTimeout(TEST_TIMEOUT_LONG)
    ;({ page, serverURL } = await openAdmin({ name: 'autosave', browser }))
    editURL = new AdminUrlUtil(serverURL, pagesSlug).edit(
      await createTestPage({ page, serverURL, slug: 'test-autosave' }),
    )
  })

  test('should say Saved beside Publish after an autosave', async () => {
    await page.goto(editURL)

    const controls = page.locator('.doc-controls__controls')
    const saved = controls.locator('.autosave-saved')
    await expect(saved).toBeHidden()

    await page.locator('#field-title').fill('Despre noi, pe scurt')
    await expect(controls.locator('.autosave')).toHaveText('Saving...')
    await expect(saved).toHaveText('Saved')
    await expect(controls.locator('.autosave')).toBeHidden()

    const savedBox = await saved.boundingBox()
    const publishBox = await page.locator('#action-save').boundingBox()
    expect((savedBox?.x ?? 0) + (savedBox?.width ?? 0)).toBeLessThanOrEqual(publishBox?.x ?? 0)
  })
})
