import type { Field } from 'payload'

import { describe, expect, it } from 'vitest'

import { getLocaleStatus } from './getLocaleStatus.js'

const fields: Field[] = [
  {
    type: 'tabs',
    tabs: [
      {
        fields: [
          { name: 'title', type: 'text', localized: true, required: true },
          { type: 'row', fields: [{ name: 'intro', type: 'text', localized: true }] },
        ],
        label: 'Content',
      },
      {
        name: 'seo',
        fields: [{ name: 'description', type: 'textarea', localized: true, required: true }],
      },
    ],
  },
  { name: 'slug', type: 'text', required: true },
]

const data = {
  slug: 'despre-noi',
  intro: { ru: 'Привет' },
  seo: { description: { en: '', ro: 'Descriere' } },
  title: { en: 'About us', ro: 'Despre noi' },
}

describe('getLocaleStatus', () => {
  it('should use the publish state when every required field has a value', () => {
    expect(getLocaleStatus({ data, fields, locale: 'ro', publishState: 'changed' })).toEqual({
      filled: 2,
      required: 2,
      state: 'changed',
    })
  })

  it('should be complete when the document has no drafts', () => {
    expect(getLocaleStatus({ data, fields, locale: 'ro' })?.state).toBe('complete')
  })

  it('should count filled required fields, also when the locale is published', () => {
    expect(getLocaleStatus({ data, fields, locale: 'en', publishState: 'published' })).toEqual({
      filled: 1,
      required: 2,
      state: 'incomplete',
    })
    expect(getLocaleStatus({ data, fields, locale: 'ru' })).toEqual({
      filled: 0,
      required: 2,
      state: 'incomplete',
    })
  })

  it('should be missing when no localized field has a value', () => {
    expect(getLocaleStatus({ data, fields, locale: 'fr' })?.state).toBe('missing')
    expect(getLocaleStatus({ data: undefined, fields, locale: 'ro' })?.state).toBe('missing')
  })

  it('should not count the publish state as content', () => {
    expect(
      getLocaleStatus({
        data: { _status: 'draft', title: '' },
        fields: [
          { name: 'title', type: 'text', localized: true, required: true },
          { name: '_status', type: 'select', localized: true, options: ['draft', 'published'] },
        ],
        publishState: 'draft',
      })?.state,
    ).toBe('missing')
  })

  it('should read the values directly when the data holds one locale', () => {
    expect(
      getLocaleStatus({
        data: { seo: { description: 'Descriere' }, title: 'Despre noi' },
        fields,
        publishState: 'draft',
      })?.state,
    ).toBe('draft')
  })

  it('should return null without localized fields', () => {
    expect(getLocaleStatus({ data, fields: [{ name: 'slug', type: 'text' }] })).toBeNull()
  })
})
