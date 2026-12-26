import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

import { AdminUrlUtil } from '../__helpers/shared/adminUrlUtil.js'
import { TEST_TIMEOUT_LONG } from '../playwright.config.js'
import { mediaSlug } from './collections/Media.js'
import { newsSlug } from './collections/News.js'
import { pagesSlug } from './collections/Pages.js'
import { openAdmin } from './openAdmin.js'

test.describe('Config slots the AudiViz app relies on', () => {
  let page: Page
  let serverURL: string
  let url: AdminUrlUtil

  test.beforeAll(async ({ browser }, testInfo) => {
    testInfo.setTimeout(TEST_TIMEOUT_LONG)
    ;({ page, serverURL } = await openAdmin({ name: 'config-slots', browser }))
    url = new AdminUrlUtil(serverURL, pagesSlug)
  })

  test('should show our own widget on the dashboard', async () => {
    await page.goto(url.admin)

    const widget = page.locator('.card.audiviz-new-messages-widget')
    await expect(widget.getByRole('heading')).toHaveText('New messages')
    await expect(widget.locator('p')).toHaveText(/^\d+$/)
  })

  test('should render our status cell with the built-in labels', async () => {
    const newsURL = new AdminUrlUtil(serverURL, newsSlug)
    await page.goto(newsURL.list)

    await expect(page.locator('#heading-_status')).toContainText('Status')
    await expect(page.locator('.cell-_status .audiviz-status-chip .status-cell--draft')).toHaveText(
      'Draft',
    )
  })

  test('should show our empty state on a list without results', async () => {
    const mediaURL = new AdminUrlUtil(serverURL, mediaSlug)
    await page.goto(`${mediaURL.list}?search=nothing-has-this-name`)

    await expect(page.locator('.no-results__title')).toHaveText('No images yet')
    await expect(page.locator('.no-results__actions a')).toHaveText('Upload an image')
  })
})
