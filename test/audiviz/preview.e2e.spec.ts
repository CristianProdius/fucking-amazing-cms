import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

import { AdminUrlUtil } from '../__helpers/shared/adminUrlUtil.js'
import { POLL_TOPASS_TIMEOUT, TEST_TIMEOUT_LONG } from '../playwright.config.js'
import { pagesSlug } from './collections/Pages.js'
import { createTestPage, openAdmin } from './openAdmin.js'

test.describe('Preview', () => {
  let page: Page
  let serverURL: string
  let editURL: string

  test.beforeAll(async ({ browser }, testInfo) => {
    testInfo.setTimeout(TEST_TIMEOUT_LONG)
    ;({ page, serverURL } = await openAdmin({ name: 'preview', browser }))
    editURL = new AdminUrlUtil(serverURL, pagesSlug).edit(
      await createTestPage({ page, serverURL, slug: 'test-preview' }),
    )
  })

  /** Waits until the choice is stored. A late save would change what the next page load shows. */
  const togglePreview = () =>
    Promise.all([
      page.waitForResponse(
        (response) =>
          response.url().includes(`/payload-preferences/collection-${pagesSlug}`) &&
          response.request().method() === 'POST',
      ),
      page.locator('#live-preview-toggler').click(),
    ])

  test('should show the preview beside the form from 1024px and close it below', async () => {
    const form = page.locator('.document-fields')
    const preview = page.locator('.live-preview-window')

    for (const width of [1440, 1024]) {
      await page.setViewportSize({ height: 900, width })
      await page.goto(editURL)
      await expect(form).toBeVisible()
      await expect(preview).toBeVisible()

      await expect(async () => {
        const formBox = await form.boundingBox()
        const previewBox = await preview.boundingBox()
        const sidebarBox = await page.locator('.document-fields__sidebar-wrap').boundingBox()
        // The sidebar goes under the fields, so nothing disappears behind the preview.
        expect((sidebarBox?.x ?? 0) + (sidebarBox?.width ?? 0)).toBeLessThanOrEqual(
          (previewBox?.x ?? 0) + 1,
        )
        expect(Math.abs((formBox?.width ?? 0) - (previewBox?.width ?? 0))).toBeLessThan(3)
      }).toPass({ timeout: POLL_TOPASS_TIMEOUT })
    }

    await page.setViewportSize({ height: 900, width: 800 })
    await page.goto(editURL)
    await expect(form).toBeVisible()
    await expect(preview).toBeHidden()

    // Opening it by hand fills the width. Closing it brings the form back.
    await togglePreview()
    await expect(preview).toBeVisible()
    await expect(form).toBeHidden()
    await togglePreview()
    await expect(form).toBeVisible()

    await page.setViewportSize({ height: 720, width: 1280 })
  })

  test('should keep the wide-screen preview choice after a visit on a narrow screen', async () => {
    const preview = page.locator('.live-preview-window')
    await page.goto(editURL)
    await expect(page.locator('#live-preview-toggler')).toBeVisible()
    if (await preview.isHidden()) {
      await togglePreview()
    }
    await expect(preview).toBeVisible()

    await page.setViewportSize({ height: 900, width: 800 })
    await page.goto(editURL)
    await expect(preview).toBeHidden()

    await page.setViewportSize({ height: 720, width: 1280 })
    await page.goto(editURL)
    await expect(preview).toBeVisible()
  })
})
