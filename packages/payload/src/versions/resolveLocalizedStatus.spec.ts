import { describe, expect, it } from 'vitest'

import type { SanitizedLocalizationConfig } from '../config/types.js'
import type { Field } from '../fields/config/types.js'
import type { JsonObject, PayloadRequest } from '../types/index.js'

import {
  createCreatedByField,
  createUpdatedByField,
} from '../fields/baseFields/authorship/index.js'
import { resolveLocalizedStatus } from './resolveLocalizedStatus.js'

const localization = {
  defaultLocale: 'ro',
  localeCodes: ['ro', 'ru', 'en'],
  locales: [
    { code: 'ro', label: 'Romanian' },
    { code: 'ru', label: 'Russian' },
    { code: 'en', label: 'English' },
  ],
} as SanitizedLocalizationConfig

const fields: Field[] = [
  { name: 'title', type: 'text', localized: true },
  { name: 'slug', type: 'text' },
  { name: 'updatedByName', type: 'text', custom: { ignoreForLocalizedStatus: true } },
  createCreatedByField({ authCollections: ['users'] }),
  createUpdatedByField({
    authCollections: ['users'],
    // Custom data added by an app must not drop the built-in flag.
    overrides: { custom: { appData: true } },
  }),
]

const existingDoc: JsonObject = {
  slug: 'home',
  _status: { en: 'published', ro: 'published', ru: 'published' },
  createdBy: { relationTo: 'users', value: 1 },
  title: { en: 'Home', ro: 'Acasa', ru: 'Главная' },
  updatedBy: { relationTo: 'users', value: 1 },
  updatedByName: 'First editor',
}

const saveRomanianDraft = (changes: JsonObject) =>
  resolveLocalizedStatus({
    configBlockReferences: [],
    existingDoc,
    fields,
    isSavingDraft: true,
    locale: 'ro',
    localization,
    req: {} as PayloadRequest,
    result: {
      ...existingDoc,
      _status: 'draft',
      title: { ...existingDoc.title, ro: 'Acasă' },
      ...changes,
    },
    shouldApplyAllLocalesStatusChange: false,
    statusFieldAccess: true,
  })

describe('resolveLocalizedStatus', () => {
  it.each([
    { name: 'updatedBy', changes: { updatedBy: { relationTo: 'users', value: 2 } } },
    { name: 'createdBy', changes: { createdBy: { relationTo: 'users', value: 2 } } },
    { name: 'a field that opts out', changes: { updatedByName: 'Second editor' } },
  ])('should draft only the saved locale when $name changes', async ({ changes }) => {
    expect(await saveRomanianDraft(changes)).toStrictEqual({
      en: 'published',
      ro: 'draft',
      ru: 'published',
    })
  })

  it('should draft every locale when shared content changes along with updatedBy', async () => {
    expect(
      await saveRomanianDraft({ slug: 'start', updatedBy: { relationTo: 'users', value: 2 } }),
    ).toStrictEqual({ en: 'draft', ro: 'draft', ru: 'draft' })
  })
})
