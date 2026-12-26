import { describe, expect, it } from 'vitest'

import { draftListQuery, draftLocales, draftWhere, editorOf, firstText } from './draftLocales.js'

const locales = ['ro', 'ru', 'en']

describe('draftLocales', () => {
  it('lists the languages whose status is draft, in the configured order', () => {
    expect(draftLocales({ en: 'draft', ro: 'published', ru: 'draft' }, locales)).toEqual([
      'ru',
      'en',
    ])
  })

  it('is empty for a plain status', () => {
    expect(draftLocales('draft', locales)).toEqual([])
  })
})

describe('draftWhere', () => {
  it('matches any language when the status is localized', () => {
    expect(draftWhere(true, locales)).toEqual({
      or: [
        { '_status.ro': { equals: 'draft' } },
        { '_status.ru': { equals: 'draft' } },
        { '_status.en': { equals: 'draft' } },
      ],
    })
  })

  it('matches the single status otherwise', () => {
    expect(draftWhere(false, locales)).toEqual({ _status: { equals: 'draft' } })
  })
})

describe('firstText', () => {
  it('prefers the given language, then the configured order', () => {
    expect(firstText({ en: 'Home', ro: '', ru: 'Главная' }, 'ru', locales)).toBe('Главная')
    expect(firstText({ en: 'Home', ro: '' }, 'ru', locales)).toBe('Home')
    expect(firstText('Home', 'ru', locales)).toBe('Home')
    expect(firstText(undefined, 'ru', locales)).toBeUndefined()
  })
})

describe('draftListQuery', () => {
  it('opens the list in the language, filtered on its status', () => {
    expect(decodeURIComponent(draftListQuery('ru'))).toBe(
      '?locale=ru&where[or][0][and][0][_status][equals]=draft',
    )
    expect(decodeURIComponent(draftListQuery())).toBe(
      '?where[or][0][and][0][_status][equals]=draft',
    )
  })
})

describe('editorOf', () => {
  it('reads a stored name, or the title of a populated user', () => {
    const user = { id: 1, email: 'ana@example.com', name: 'Ana' }
    expect(editorOf({ updatedByName: 'Ion' })).toBe('Ion')
    expect(editorOf({ updatedBy: { relationTo: 'users', value: user } })).toBe('Ana')
    expect(editorOf({ updatedBy: { id: 1, email: 'ana@example.com' } })).toBe('ana@example.com')
  })

  it('is empty when the user is missing or not readable', () => {
    expect(editorOf({ updatedBy: { relationTo: 'users', value: 1 } })).toBeUndefined()
    expect(editorOf({ updatedBy: null })).toBeUndefined()
    expect(editorOf({})).toBeUndefined()
  })
})
