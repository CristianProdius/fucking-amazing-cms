import { describe, expect, it } from 'vitest'

import type { GenericTranslationsObject } from '../types.js'

import { enTranslations } from './en.js'
import { roTranslations } from './ro.js'

const maxLength = 200

function flatten({
  prefix = '',
  translations,
}: {
  prefix?: string
  translations: GenericTranslationsObject
}): Record<string, string> {
  return Object.entries(translations).reduce<Record<string, string>>((acc, [key, value]) => {
    if (typeof value === 'string') {
      return { ...acc, [`${prefix}${key}`]: value }
    }

    return { ...acc, ...flatten({ prefix: `${prefix}${key}:`, translations: value }) }
  }, {})
}

function getPlaceholders({ value }: { value: string }): string[] {
  return [...new Set(value.match(/\{\{[^}]*\}\}/g) ?? [])].sort()
}

const en = flatten({ translations: enTranslations })
const ro = flatten({ translations: roTranslations })

describe('Romanian translations', () => {
  it('should have the same keys as English', () => {
    expect(Object.keys(ro).sort()).toEqual(Object.keys(en).sort())
  })

  it.each(Object.keys(en))('should keep the English placeholders in %s', (key) => {
    expect(getPlaceholders({ value: ro[key] ?? '' })).toEqual(
      getPlaceholders({ value: en[key] ?? '' }),
    )
  })

  it('should use comma-below letters instead of the legacy cedilla forms', () => {
    // Escaped because the two forms look the same in most fonts.
    const withCedilla = Object.keys(ro).filter((key) =>
      /[\u015E\u015F\u0162\u0163]/.test(ro[key] ?? ''),
    )

    expect(withCedilla).toEqual([])
  })

  it.each([
    ['authentication:logOut', 'Deconectați-vă'],
    ['general:close', 'Închideți'],
    ['general:create', 'Creați'],
    ['general:delete', 'Ștergeți'],
    ['general:edit', 'Editați'],
    ['general:save', 'Salvați'],
    ['general:showAllLabel', 'Afișați toate {{label}}'],
    ['general:sortByLabelDirection', 'Sortați după {{label}} {{direction}}'],
    ['upload:cancelUpload', 'Anulați încărcarea'],
    ['version:restoreAsDraft', 'Restaurați ca proiect'],
  ])('should address the user formally in %s', (key, expected) => {
    expect(ro[key]).toBe(expected)
  })

  it.each([
    ['authentication:lockUntil', 'Blocat până la'],
    ['authentication:resetPasswordExpiration', 'Expirarea resetării parolei'],
    ['authentication:resetPasswordToken', 'Token de resetare a parolei'],
    ['dashboard:discardConfirmLabel', 'Renunțați'],
    [
      'dashboard:discardMessage',
      'Aveți modificări nesalvate la aspectul tabloului de bord. Sigur doriți să renunțați la ele?',
    ],
    ['dashboard:discardTitle', 'Renunțați la modificări?'],
    ['dashboard:widgetSortFieldLabel', 'Câmp de sortare'],
    ['general:checked', 'Bifat'],
    ['general:field', 'Câmp'],
    [
      'general:noResults',
      'Niciun {{label}} găsit. Fie nu există încă niciun {{label}}, fie niciunul nu se potrivește cu filtrele pe care le-ați specificat mai sus.',
    ],
    ['general:of', 'din'],
    ['general:unchecked', 'Nebifat'],
    ['upload:crop', 'Decupare'],
    ['validation:requiresAtLeast', 'Acest câmp necesită cel puțin {{count}} {{label}}.'],
    ['validation:requiresNoMoreThan', 'Acest câmp acceptă cel mult {{count}} {{label}}.'],
    ['version:changedFieldsCount_one', '{{count}} câmp modificat'],
    ['version:changedFieldsCount_other', '{{count}} câmpuri modificate'],
    ['version:compareVersions', 'Comparați versiunile'],
    ['version:modifiedOnly', 'Doar cele modificate'],
  ])('should translate the English meaning in %s', (key, expected) => {
    expect(ro[key]).toBe(expected)
  })

  it.each([
    ['general:lock', 'Blocați'],
    ['general:reindex', 'Reindexați'],
    ['general:replaceRow', 'Înlocuiți rândul'],
    ['general:reset', 'Resetați'],
    ['general:restore', 'Restaurați'],
    ['general:unlock', 'Deblocați'],
    ['upload:download', 'Descărcați'],
    ['version:schedulePublish', 'Programați publicarea'],
    ['version:unpublish', 'Anulați publicarea'],
  ])('should use a verb for the action in %s', (key, expected) => {
    expect(ro[key]).toBe(expected)
  })

  it.each([
    ['general:newItemsCount', 'Noi: {{count}}'],
    ['general:nothingHereYet', 'Nu există încă nimic aici'],
    ['general:nothingHereYetDescription', 'Adăugați primul element și va apărea aici.'],
    ['general:saved', 'Salvat'],
    ['localization:stateComplete', 'Complet'],
    ['localization:stateDraft', 'Gata, nepublicat'],
    ['localization:stateIncomplete', 'Incomplet {{filled}}/{{required}}'],
    ['localization:stateMissing', 'Lipsește'],
  ])('should have the AudiViz string %s', (key, expected) => {
    expect(ro[key]).toBe(expected)
  })

  it('should not have a value over 200 characters unless the English value is also long', () => {
    // Romanian runs longer than English, so a long value may be up to 1.5 times the English length.
    const tooLong = Object.keys(ro).filter((key) => {
      const length = ro[key]?.length ?? 0

      return length > maxLength && length > (en[key]?.length ?? 0) * 1.5
    })

    expect(tooLong).toEqual([])
  })
})
