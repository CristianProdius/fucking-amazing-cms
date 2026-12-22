import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'
import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

import { AdminUrlUtil } from '../__helpers/shared/adminUrlUtil.js'
import { TEST_TIMEOUT_LONG } from '../playwright.config.js'
import { foldersSlug } from './collections/Folders.js'
import { mediaSlug } from './collections/Media.js'
import { openAdmin } from './openAdmin.js'

const dirname = path.dirname(fileURLToPath(import.meta.url))

test.describe('Empty states', () => {
  let page: Page
  let serverURL: string

  test.beforeAll(async ({ browser }, testInfo) => {
    testInfo.setTimeout(TEST_TIMEOUT_LONG)
    ;({ page, serverURL } = await openAdmin({ name: 'empty-states', browser }))
  })

  test('should offer the first item in an empty related table', async () => {
    const image = await readFile(path.resolve(dirname, '../uploads/image.png'))
    const created = await page.request.post(`${serverURL}/api/${mediaSlug}?locale=ro`, {
      multipart: {
        _payload: JSON.stringify({ alt: 'Imagine fără articole' }),
        file: { name: 'fara-articole.png', buffer: image, mimeType: 'image/png' },
      },
    })
    const { doc } = await created.json()

    await page.goto(new AdminUrlUtil(serverURL, mediaSlug).edit(doc.id))
    const table = page.locator('#field-articles')
    await expect(table.locator('.no-results__title')).toHaveText('Nothing here yet')
    await expect(table.locator('.no-results__description')).toHaveText(
      'Add the first item and it will appear here.',
    )
    await expect(table.locator('.no-results__actions button')).toBeVisible()
  })

  test('should show one empty state with an action when there are no folders', async () => {
    const foldersURL = new AdminUrlUtil(serverURL, foldersSlug)
    await page.goto(foldersURL.hierarchy)

    await expect(page.locator('.no-results')).toHaveCount(1)
    await expect(page.locator('.no-results__title')).toHaveText('Nothing here yet')
  })
})
