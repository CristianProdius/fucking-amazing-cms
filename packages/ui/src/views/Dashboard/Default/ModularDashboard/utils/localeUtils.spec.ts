import type { Field } from 'payload'

import { describe, expect, it } from 'vitest'

import { extractLocaleData, mergeLocaleData } from './localeUtils.js'

const fields: Field[] = [
  {
    name: 'counters',
    type: 'array',
    fields: [
      { name: 'relatedCollection', type: 'text' },
      { name: 'label', type: 'text', localized: true },
    ],
  },
]

describe('widget data with array fields', () => {
  it('keeps the rows and reads one language', () => {
    expect(
      extractLocaleData(
        {
          counters: [{ id: 'a', label: { en: 'Pages', ro: 'Pagini' }, relatedCollection: 'pages' }],
        },
        'ro',
        fields,
      ),
    ).toEqual({ counters: [{ id: 'a', label: 'Pagini', relatedCollection: 'pages' }] })
  })

  it('leaves a missing array undefined', () => {
    expect(extractLocaleData({}, 'ro', fields)).toEqual({ counters: undefined })
  })

  it('merges rows by id, so reordered and removed rows keep their other languages', () => {
    expect(
      mergeLocaleData(
        {
          counters: [
            { id: 'a', label: { en: 'Pages' }, relatedCollection: 'pages' },
            { id: 'b', label: { en: 'News' }, relatedCollection: 'news' },
          ],
        },
        {
          counters: [
            { id: 'b', label: 'Noutăți', relatedCollection: 'news' },
            { id: 'c', label: 'Mesaje', relatedCollection: 'messages' },
          ],
        },
        'ro',
        fields,
      ),
    ).toEqual({
      counters: [
        { id: 'b', label: { en: 'News', ro: 'Noutăți' }, relatedCollection: 'news' },
        { id: 'c', label: { ro: 'Mesaje' }, relatedCollection: 'messages' },
      ],
    })
  })

  it('stores no rows when the form has none', () => {
    expect(mergeLocaleData({ counters: [{ id: 'a' }] }, {}, 'ro', fields)).toEqual({ counters: [] })
  })
})
