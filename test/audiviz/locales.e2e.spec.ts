import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

import { changeLocale, openLocaleSelector } from '../__helpers/e2e/helpers.js'
import { AdminUrlUtil } from '../__helpers/shared/adminUrlUtil.js'
import { TEST_TIMEOUT_LONG } from '../playwright.config.js'
import { pagesSlug } from './collections/Pages.js'
import { createTestPage, openAdmin } from './openAdmin.js'

test.describe('Language states', () => {
  let page: Page
  let serverURL: string
  let url: AdminUrlUtil
  let editURL: string

  test.beforeAll(async ({ browser }, testInfo) => {
    testInfo.setTimeout(TEST_TIMEOUT_LONG)
    ;({ page, serverURL } = await openAdmin({ name: 'locales', browser }))
    url = new AdminUrlUtil(serverURL, pagesSlug)
    editURL = new AdminUrlUtil(serverURL, pagesSlug).edit(
      await createTestPage({ page, serverURL, slug: 'test-locales' }),
    )
  })

  test('should show the state of every language in the editor and the switcher', async () => {
    await page.goto(editURL)

    await expect(page.locator('.audiviz-locale-chips li')).toHaveText([
      'RO: Published',
      'RU: Missing',
      'EN: Published',
    ])

    await openLocaleSelector(page)
    await expect(page.locator('.localizer__locale-state')).toHaveText([
      'Published',
      'Missing',
      'Published',
    ])
    await page.keyboard.press('Escape')
  })

  test('should update the current language after each save', async () => {
    await page.goto(editURL)

    const romanian = page.locator('.audiviz-locale-chips li').first()
    const title = page.locator('#field-title')
    await expect(romanian).toHaveText('RO: Published')

    await title.fill('Despre noi, pe scurt')
    await expect(romanian).toHaveText('RO: Changed')
    await title.fill('')
    await expect(romanian).toHaveText('RO: Missing')
    await title.fill('Despre noi')
    await expect(romanian).toHaveText('RO: Changed')
  })

  test('should keep an untranslated language missing after switching to it', async () => {
    await page.goto(editURL)
    await changeLocale(page, 'ru')

    await expect(page.locator('#field-title')).toHaveValue('')
    await expect(page.locator('.audiviz-locale-chips li').nth(1)).toHaveText('RU: Missing')

    await changeLocale(page, 'ro')
  })

  test('should render the language chips on the list view without an open document', async () => {
    await page.goto(url.list)
    await expect(page.locator('.collection-list')).toBeVisible()
    await expect(page.locator('.audiviz-locale-chips')).toBeHidden()
  })
})
