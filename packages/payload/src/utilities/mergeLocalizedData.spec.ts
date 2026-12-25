import type { Field } from '../fields/config/types.js'

import { describe, expect, it } from 'vitest'

import { mergeLocalizedData } from './mergeLocalizedData.js'

describe('mergeLocalizedData', () => {
  const localesToUpdate = ['en']
  const configBlockReferences = []

  describe('simple fields', () => {
    it('should merge localized field values for selected locales', () => {
      const fields: Field[] = [
        {
          name: 'title',
          type: 'text',
          localized: true,
        },
      ]

      const docWithLocales = {
        title: {
          en: 'English Title',
          es: 'Spanish Title',
          de: 'German Title',
        },
      }

      const dataWithLocales = {
        title: {
          en: 'Updated English Title',
          es: 'Updated Spanish Title',
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.title).toEqual({
        en: 'Updated English Title',
        es: 'Spanish Title',
        de: 'German Title',
      })
    })

    it('should keep doc value for non-localized fields', () => {
      const fields: Field[] = [
        {
          name: 'title',
          type: 'text',
          localized: false,
        },
      ]

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales: {
          title: 'New Title',
        },
        docWithLocales: {
          title: 'Old Title',
        },
        fields,
        localesToUpdate,
      })

      expect(result.title).toBe('New Title')

      const missingData = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales: {},
        docWithLocales: {
          title: 'Old Title',
        },
        fields,
        localesToUpdate,
      })

      expect(missingData.title).toBe('Old Title')

      const undefinedData = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales: {
          title: undefined,
        },
        docWithLocales: {
          title: 'Old Title',
        },
        fields,
        localesToUpdate,
      })

      expect(undefinedData.title).toBe('Old Title')

      const updatedData = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales: {
          title: 'Updated Title',
        },
        docWithLocales: {},
        fields,
        localesToUpdate,
      })

      expect(updatedData.title).toBe('Updated Title')
    })
  })

  describe('groups', () => {
    it('should merge localized group with locale keys at top level', () => {
      const fields: Field[] = [
        {
          name: 'meta',
          type: 'group',
          localized: true,
          fields: [
            {
              name: 'title',
              type: 'text',
            },
            {
              name: 'description',
              type: 'text',
            },
          ],
        },
      ]

      const docWithLocales = {
        meta: {
          en: {
            title: 'EN Title',
            description: 'EN Desc',
          },
          es: {
            title: 'ES Title',
            description: 'ES Desc',
          },
        },
      }

      const dataWithLocales = {
        meta: {
          en: {
            title: 'Updated EN Title',
            description: 'Updated EN Desc',
          },
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.meta).toEqual({
        en: {
          title: 'Updated EN Title',
          description: 'Updated EN Desc',
        },
        es: {
          title: 'ES Title',
          description: 'ES Desc',
        },
      })
    })

    it('should handle non-localized group with localized children', () => {
      const fields: Field[] = [
        {
          name: 'meta',
          type: 'group',
          localized: false,
          fields: [
            {
              name: 'title',
              type: 'text',
              localized: true,
            },
            {
              name: 'version',
              type: 'number',
              localized: false,
            },
          ],
        },
      ]

      const docWithLocales = {
        meta: {
          title: {
            en: 'EN Title',
            es: 'ES Title',
          },
          version: 1,
        },
      }

      const dataWithLocales = {
        meta: {
          title: {
            en: 'Updated EN Title',
          },
          version: 2,
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.meta).toEqual({
        title: {
          en: 'Updated EN Title',
          es: 'ES Title',
        },
        version: 2,
      })
    })
  })

  describe('arrays', () => {
    it('should merge localized array with locale keys at top level', () => {
      const fields: Field[] = [
        {
          name: 'items',
          type: 'array',
          localized: true,
          fields: [
            {
              name: 'name',
              type: 'text',
            },
          ],
        },
      ]

      const docWithLocales = {
        items: {
          en: [{ name: 'EN Item 1' }, { name: 'EN Item 2' }],
          es: [{ name: 'ES Item 1' }],
        },
      }

      const dataWithLocales = {
        items: {
          en: [{ name: 'Updated EN Item 1' }, { name: 'Updated EN Item 2' }],
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.items).toEqual({
        en: [{ name: 'Updated EN Item 1' }, { name: 'Updated EN Item 2' }],
        es: [{ name: 'ES Item 1' }],
      })
    })

    it('should handle non-localized array with localized children', () => {
      const fields: Field[] = [
        {
          name: 'items',
          type: 'array',
          localized: false,
          fields: [
            {
              name: 'name',
              type: 'text',
              localized: true,
            },
          ],
        },
      ]

      const docWithLocales = {
        items: [
          {
            name: {
              en: 'EN Item 1',
              es: 'ES Item 1',
            },
          },
          {
            name: {
              en: 'EN Item 2',
              es: 'ES Item 2',
            },
          },
        ],
      }

      const dataWithLocales = {
        items: [
          {
            name: {
              en: 'Updated EN Item 1',
            },
          },
          {
            name: {
              en: 'Updated EN Item 2',
            },
          },
        ],
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.items).toEqual([
        {
          name: {
            en: 'Updated EN Item 1',
            es: 'ES Item 1',
          },
        },
        {
          name: {
            en: 'Updated EN Item 2',
            es: 'ES Item 2',
          },
        },
      ])
    })
  })

  describe('blocks', () => {
    it('should merge localized blocks with locale keys at top level', () => {
      const fields: Field[] = [
        {
          name: 'content',
          type: 'blocks',
          localized: true,
          blocks: [
            {
              slug: 'text',
              fields: [
                {
                  name: 'text',
                  type: 'text',
                },
              ],
            },
          ],
        },
      ]

      const docWithLocales = {
        content: {
          en: [{ blockType: 'text', text: 'EN Text' }],
          es: [{ blockType: 'text', text: 'ES Text' }],
        },
      }

      const dataWithLocales = {
        content: {
          en: [{ blockType: 'text', text: 'Updated EN Text' }],
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.content).toEqual({
        en: [{ blockType: 'text', text: 'Updated EN Text' }],
        es: [{ blockType: 'text', text: 'ES Text' }],
      })
    })

    it('should handle blocks with nested arrays', () => {
      const fields: Field[] = [
        {
          name: 'content',
          type: 'blocks',
          localized: true,
          blocks: [
            {
              slug: 'nested',
              fields: [
                {
                  name: 'items',
                  type: 'array',
                  fields: [
                    {
                      name: 'name',
                      type: 'text',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ]

      const docWithLocales = {
        content: {
          en: [
            {
              blockType: 'nested',
              items: [{ name: 'EN Item 1' }],
            },
          ],
          es: [
            {
              blockType: 'nested',
              items: [{ name: 'ES Item 1' }],
            },
          ],
        },
      }

      const dataWithLocales = {
        content: {
          en: [
            {
              blockType: 'nested',
              items: [{ name: 'Updated EN Item 1' }],
            },
          ],
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.content).toEqual({
        en: [
          {
            blockType: 'nested',
            items: [{ name: 'Updated EN Item 1' }],
          },
        ],
        es: [
          {
            blockType: 'nested',
            items: [{ name: 'ES Item 1' }],
          },
        ],
      })
    })
  })

  describe('tabs', () => {
    it('should merge localized named tabs with locale keys at top level', () => {
      const fields: Field[] = [
        {
          type: 'tabs',
          tabs: [
            {
              name: 'meta',
              localized: true,
              fields: [
                {
                  name: 'title',
                  type: 'text',
                },
              ],
            },
          ],
        },
      ]

      const docWithLocales = {
        meta: {
          en: {
            title: 'EN Title',
          },
          es: {
            title: 'ES Title',
          },
        },
      }

      const dataWithLocales = {
        meta: {
          en: {
            title: 'Updated EN Title',
          },
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.meta).toEqual({
        en: {
          title: 'Updated EN Title',
        },
        es: {
          title: 'ES Title',
        },
      })
    })

    it('should handle unnamed tabs with localized fields', () => {
      const fields: Field[] = [
        {
          type: 'tabs',
          tabs: [
            {
              label: 'tab1',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  localized: true,
                },
              ],
            },
          ],
        },
      ]

      const docWithLocales = {
        title: {
          en: 'EN Title',
          es: 'ES Title',
        },
      }

      const dataWithLocales = {
        title: {
          en: 'Updated EN Title',
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.title).toEqual({
        en: 'Updated EN Title',
        es: 'ES Title',
      })
    })
  })

  describe('deeply nested structures', () => {
    it('should handle multiple levels of nesting with locale keys only at topmost localized field', () => {
      const fields: Field[] = [
        {
          name: 'outer',
          type: 'group',
          localized: true,
          fields: [
            {
              name: 'inner',
              type: 'group',
              localized: false,
              fields: [
                {
                  name: 'items',
                  type: 'array',
                  localized: false,
                  fields: [
                    {
                      name: 'text',
                      type: 'text',
                      localized: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ]

      const docWithLocales = {
        outer: {
          en: {
            inner: {
              items: [{ text: 'EN Item 1' }],
            },
          },
          es: {
            inner: {
              items: [{ text: 'ES Item 1' }],
            },
          },
        },
      }

      const dataWithLocales = {
        outer: {
          en: {
            inner: {
              items: [{ text: 'Updated EN Item 1' }],
            },
          },
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate,
      })

      expect(result.outer).toEqual({
        en: {
          inner: {
            items: [{ text: 'Updated EN Item 1' }],
          },
        },
        es: {
          inner: {
            items: [{ text: 'ES Item 1' }],
          },
        },
      })
    })
  })

  describe('multiple selected locales', () => {
    it('should merge multiple locales when selected', () => {
      const fields: Field[] = [
        {
          name: 'title',
          type: 'text',
          localized: true,
        },
      ]

      const docWithLocales = {
        title: {
          en: 'EN Title',
          es: 'ES Title',
          de: 'DE Title',
          fr: 'FR Title',
        },
      }

      const dataWithLocales = {
        title: {
          en: 'Updated EN Title',
          es: 'Updated ES Title',
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate: ['en', 'es'],
      })

      expect(result.title).toEqual({
        en: 'Updated EN Title',
        es: 'Updated ES Title',
        de: 'DE Title',
        fr: 'FR Title',
      })
    })
  })

  describe('pass through fields, rows, collapsibles, unnamed tabs, unnamed groups', () => {
    it('should not lose merged locale data when processing unnamed tabs', () => {
      const fields: Field[] = [
        {
          name: 'title',
          type: 'text',
          localized: true,
        },
        {
          type: 'tabs',
          tabs: [
            {
              label: 'Other Fields',
              fields: [
                {
                  name: 'description',
                  type: 'text',
                  localized: true,
                },
              ],
            },
          ],
        },
      ]

      const docWithLocales = {
        title: {
          en: 'English Title',
        },
        description: {
          en: 'English Description',
        },
      }

      const dataWithLocales = {
        title: {
          en: 'English Title',
          es: 'Spanish Title',
        },
        description: {
          en: 'English Description',
          es: 'Spanish Description',
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate: ['es'],
      })

      expect(result.title).toEqual({
        en: 'English Title',
        es: 'Spanish Title',
      })

      expect(result.description).toEqual({
        en: 'English Description',
        es: 'Spanish Description',
      })
    })

    it('should not lose other locale data when processing unnamed groups', () => {
      // https://github.com/payloadcms/payload/issues/15642
      const fields: Field[] = [
        {
          name: 'textFieldRoot',
          type: 'text',
        },
        {
          name: 'textFieldRootLocalized',
          type: 'text',
          localized: true,
        },
        // Unnamed group - fields at same data level as root
        {
          type: 'group',
          fields: [
            {
              name: 'textFieldNested',
              type: 'text',
            },
            {
              name: 'textFieldNestedLocalized',
              type: 'text',
              localized: true,
            },
          ],
        },
      ]

      // Document already has English data published
      const docWithLocales = {
        textFieldRoot: 'Root Value',
        textFieldRootLocalized: {
          en: 'English Root Localized',
          es: 'Spanish Root Localized',
        },
        textFieldNested: 'Nested Value',
        textFieldNestedLocalized: {
          en: 'English Nested Localized',
          es: 'Spanish Nested Localized',
        },
      }

      // Publishing only English locale with updated data
      const dataWithLocales = {
        textFieldRoot: 'Updated Root Value',
        textFieldRootLocalized: {
          en: 'Updated English Root Localized',
        },
        textFieldNested: 'Updated Nested Value',
        textFieldNestedLocalized: {
          en: 'Updated English Nested Localized',
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate: ['en'],
      })

      // Root non-localized field should be updated
      expect(result.textFieldRoot).toBe('Updated Root Value')

      // Root localized field should merge: update en, preserve es
      expect(result.textFieldRootLocalized).toEqual({
        en: 'Updated English Root Localized',
        es: 'Spanish Root Localized',
      })

      // Nested non-localized field should be updated
      expect(result.textFieldNested).toBe('Updated Nested Value')

      // Nested localized field should merge: update en, preserve es
      // This is the bug - es data is lost
      expect(result.textFieldNestedLocalized).toEqual({
        en: 'Updated English Nested Localized',
        es: 'Spanish Nested Localized',
      })
    })

    it('should not lose other locale data when processing row fields', () => {
      const fields: Field[] = [
        {
          type: 'row',
          fields: [
            {
              name: 'rowFieldLocalized',
              type: 'text',
              localized: true,
            },
          ],
        },
      ]

      const docWithLocales = {
        rowFieldLocalized: {
          en: 'English Value',
          es: 'Spanish Value',
        },
      }

      const dataWithLocales = {
        rowFieldLocalized: {
          en: 'Updated English Value',
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate: ['en'],
      })

      expect(result.rowFieldLocalized).toEqual({
        en: 'Updated English Value',
        es: 'Spanish Value',
      })
    })

    it('should preserve other locale data when updating through unnamed tabs', () => {
      const fields: Field[] = [
        {
          type: 'tabs',
          tabs: [
            {
              label: 'Tab 1',
              fields: [
                {
                  name: 'tabFieldLocalized',
                  type: 'text',
                  localized: true,
                },
              ],
            },
          ],
        },
      ]

      // Document has both en and es data
      const docWithLocales = {
        tabFieldLocalized: {
          en: 'English Value',
          es: 'Spanish Value',
        },
      }

      // Only updating en
      const dataWithLocales = {
        tabFieldLocalized: {
          en: 'Updated English Value',
        },
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate: ['en'],
      })

      // es should be preserved
      expect(result.tabFieldLocalized).toEqual({
        en: 'Updated English Value',
        es: 'Spanish Value',
      })
    })
  })

  describe('block metadata preservation', () => {
    it('should preserve blockType, id, and blockName when existing doc has no blocks', () => {
      // Reproduces the bug where autosave creates a doc without blocks,
      // then blocks are added and publishing a specific locale drops metadata
      const fields: Field[] = [
        {
          name: 'layout',
          type: 'blocks',
          blocks: [
            {
              slug: 'content',
              fields: [
                {
                  name: 'richText',
                  type: 'richText',
                  localized: true,
                },
              ],
            },
          ],
        },
      ]

      // Main doc has no blocks (autosave wrote before blocks were added)
      const docWithLocales = {}

      const dataWithLocales = {
        layout: [
          {
            blockType: 'content',
            id: 'abc123',
            blockName: 'My Content Block',
            richText: { en: 'Hello' },
          },
        ],
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate: ['en'],
      })

      expect(result.layout).toHaveLength(1)
      expect(result.layout[0].blockType).toBe('content')
      expect(result.layout[0].id).toBe('abc123')
      expect(result.layout[0].blockName).toBe('My Content Block')
    })

    it('should preserve blockType and id when existing doc has undefined for block field', () => {
      const fields: Field[] = [
        {
          name: 'layout',
          type: 'blocks',
          blocks: [
            {
              slug: 'text',
              fields: [
                {
                  name: 'text',
                  type: 'text',
                  localized: true,
                },
              ],
            },
          ],
        },
      ]

      // existingValue is undefined (field not present in existing doc)
      const docWithLocales = {
        layout: undefined,
      }

      const dataWithLocales = {
        layout: [
          {
            blockType: 'text',
            id: 'def456',
            text: { en: 'English text', es: 'Spanish text' },
          },
        ],
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate: ['en'],
      })

      expect(result.layout).toHaveLength(1)
      expect(result.layout[0].blockType).toBe('text')
      expect(result.layout[0].id).toBe('def456')
      expect(result.layout[0].text).toEqual({ en: 'English text' })
    })

    it('should preserve blockType when existing doc already has blocks', () => {
      // Ensures the fix doesn't break the happy path
      const fields: Field[] = [
        {
          name: 'layout',
          type: 'blocks',
          blocks: [
            {
              slug: 'content',
              fields: [
                {
                  name: 'body',
                  type: 'text',
                  localized: true,
                },
              ],
            },
          ],
        },
      ]

      const docWithLocales = {
        layout: [
          {
            blockType: 'content',
            id: 'existing-id',
            body: { en: 'Old English', es: 'Old Spanish' },
          },
        ],
      }

      const dataWithLocales = {
        layout: [
          {
            blockType: 'content',
            id: 'existing-id',
            body: { en: 'New English', es: 'New Spanish' },
          },
        ],
      }

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales,
        docWithLocales,
        fields,
        localesToUpdate: ['en'],
      })

      expect(result.layout).toHaveLength(1)
      expect(result.layout[0].blockType).toBe('content')
      expect(result.layout[0].id).toBe('existing-id')
      expect(result.layout[0].body).toEqual({ en: 'New English', es: 'Old Spanish' })
    })
  })
})

describe('clearing non-localized rows', () => {
  it.each(['array', 'blocks'] as const)(
    'should preserve an explicit null for a non-localized %s field',
    (type) => {
      const fields: Field[] =
        type === 'array'
          ? [{ name: 'rows', type: 'array', fields: [{ name: 'text', type: 'text' }] }]
          : [
              {
                name: 'rows',
                type: 'blocks',
                blocks: [{ slug: 'text', fields: [{ name: 'text', type: 'text' }] }],
              },
            ]

      const result = mergeLocalizedData({
        configBlockReferences: [],
        dataWithLocales: { rows: null },
        docWithLocales: { rows: [{ id: 'row-1', blockType: 'text', text: 'Published' }] },
        fields,
        localesToUpdate: ['en'],
      })

      expect(result.rows).toBeNull()
    },
  )
})

describe('matching rows of a shared layout when publishing one locale', () => {
  // Sanitized arrays and blocks always contain an `id` field.
  const idField: Field = { name: 'id', type: 'text' }
  const titleField: Field = { name: 'title', type: 'text', localized: true }
  const itemsField: Field = { name: 'items', type: 'array', fields: [titleField, idField] }

  const blocksFields: Field[] = [
    {
      name: 'rows',
      type: 'blocks',
      blocks: [
        { slug: 'card', fields: [titleField, itemsField, idField] },
        { slug: 'quote', fields: [titleField, { name: 'author', type: 'text' }, idField] },
      ],
    },
  ]
  const arrayFields: Field[] = [{ name: 'rows', type: 'array', fields: [titleField, idField] }]

  const publishRo = ({
    fields,
    incoming,
    published,
  }: {
    fields: Field[]
    incoming: unknown
    published: unknown
  }) =>
    mergeLocalizedData({
      configBlockReferences: [],
      dataWithLocales: { rows: incoming },
      docWithLocales: { rows: published },
      fields,
      localesToPreserve: ['ro', 'ru'],
      localesToUpdate: ['ro'],
    }).rows

  describe.each([
    { type: 'blocks', fields: blocksFields, meta: { blockType: 'card' } },
    { type: 'array', fields: arrayFields, meta: {} },
  ])('$type', ({ fields, meta }) => {
    const published = [
      { ...meta, id: 'A', title: { ro: 'A ro', ru: 'A ru' } },
      { ...meta, id: 'B', title: { ro: 'B ro', ru: 'B ru' } },
    ]

    it('should keep the other locales with their row when rows are reordered', () => {
      const rows = publishRo({
        fields,
        incoming: [
          { ...meta, id: 'B', title: { ro: 'B ro new' } },
          { ...meta, id: 'A', title: { ro: 'A ro new' } },
        ],
        published,
      })

      expect(rows).toMatchObject([
        { id: 'B', title: { ro: 'B ro new', ru: 'B ru' } },
        { id: 'A', title: { ro: 'A ro new', ru: 'A ru' } },
      ])
    })

    it('should not give a row inserted first the other locales of the old first row', () => {
      const rows = publishRo({
        fields,
        incoming: [
          { ...meta, id: 'NEW', title: { ro: 'New ro' } },
          { ...meta, id: 'A', title: { ro: 'A ro' } },
          { ...meta, id: 'B', title: { ro: 'B ro' } },
        ],
        published,
      })

      expect(rows.map(({ id, title }: any) => ({ id, title }))).toEqual([
        { id: 'NEW', title: { ro: 'New ro' } },
        { id: 'A', title: { ro: 'A ro', ru: 'A ru' } },
        { id: 'B', title: { ro: 'B ro', ru: 'B ru' } },
      ])
    })

    it('should drop the other locales of a deleted row', () => {
      const rows = publishRo({
        fields,
        incoming: [{ ...meta, id: 'B', title: { ro: 'B ro' } }],
        published,
      })

      expect(rows.map(({ id, title }: any) => ({ id, title }))).toEqual([
        { id: 'B', title: { ro: 'B ro', ru: 'B ru' } },
      ])
    })

    it.each(['incoming', 'published', 'both'])(
      'should match by position when ids are missing (%s)',
      (missing) => {
        const withoutIds = (rows: Record<string, unknown>[]) =>
          rows.map(({ id: _id, ...row }) => row)
        const incoming = [
          { ...meta, id: 'A', title: { ro: 'A ro new' } },
          { ...meta, id: 'B', title: { ro: 'B ro new' } },
        ]

        const rows = publishRo({
          fields,
          incoming: missing === 'published' ? incoming : withoutIds(incoming),
          published: missing === 'incoming' ? published : withoutIds(published),
        })

        expect(rows.map(({ title }: any) => title)).toEqual([
          { ro: 'A ro new', ru: 'A ru' },
          { ro: 'B ro new', ru: 'B ru' },
        ])
      },
    )
  })

  it('should match nested array rows inside reordered blocks', () => {
    const rows = publishRo({
      fields: blocksFields,
      incoming: [
        { id: 'B', blockType: 'card', items: [{ id: 'b1', title: { ro: 'b1 ro' } }] },
        {
          id: 'A',
          blockType: 'card',
          items: [
            { id: 'a2', title: { ro: 'a2 ro' } },
            { id: 'a3', title: { ro: 'a3 ro' } },
            { id: 'a1', title: { ro: 'a1 ro' } },
          ],
        },
      ],
      published: [
        {
          id: 'A',
          blockType: 'card',
          items: [
            { id: 'a1', title: { ro: 'a1 ro', ru: 'a1 ru' } },
            { id: 'a2', title: { ro: 'a2 ro', ru: 'a2 ru' } },
          ],
        },
        { id: 'B', blockType: 'card', items: [{ id: 'b1', title: { ro: 'b1 ro', ru: 'b1 ru' } }] },
      ],
    })

    expect(rows.map(({ items }: any) => items)).toEqual([
      [{ id: 'b1', title: { ro: 'b1 ro', ru: 'b1 ru' } }],
      [
        { id: 'a2', title: { ro: 'a2 ro', ru: 'a2 ru' } },
        { id: 'a3', title: { ro: 'a3 ro' } },
        { id: 'a1', title: { ro: 'a1 ro', ru: 'a1 ru' } },
      ],
    ])
  })

  it('should not carry data over to a block of another type', () => {
    const rows = publishRo({
      fields: blocksFields,
      incoming: [{ id: 'A', blockType: 'card', title: { ro: 'Card ro' } }],
      published: [
        { id: 'A', author: 'Someone', blockType: 'quote', title: { ro: 'Q ro', ru: 'Q ru' } },
      ],
    })

    expect(rows[0].title).toEqual({ ro: 'Card ro' })
    expect(rows[0]).not.toHaveProperty('author')
  })

  it('should replace only the published locale of a fully localized array', () => {
    const rows = publishRo({
      fields: [
        {
          name: 'rows',
          type: 'array',
          fields: [{ name: 'title', type: 'text' }, idField],
          localized: true,
        },
      ],
      incoming: {
        ro: [
          { id: 'B', title: 'B ro' },
          { id: 'A', title: 'A ro' },
        ],
        ru: [{ id: 'X', title: 'Unpublished ru' }],
      },
      published: { ro: [{ id: 'A', title: 'Old ro' }], ru: [{ id: 'C', title: 'C ru' }] },
    })

    expect(rows).toEqual({
      ro: [
        { id: 'B', title: 'B ro' },
        { id: 'A', title: 'A ro' },
      ],
      ru: [{ id: 'C', title: 'C ru' }],
    })
  })
})
