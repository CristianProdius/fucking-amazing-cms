// Adds the AudiViz admin strings to every core language file and to the client keys.
//
//   node tools/audiviz/add-translations.mjs
//
// Romanian gets its own text, and so does Russian where a string has one. The other languages get the
// English text, because the types require every key in every file.
// Existing keys are left alone, so it is safe to run again, for example after an upstream merge.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const source = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../packages/translations/src',
)

const strings = {
  'general:newItemsCount': { en: 'New: {{count}}', ro: 'Noi: {{count}}' },
  'general:nothingHereYet': { en: 'Nothing here yet', ro: 'Nu există încă nimic aici' },
  'general:nothingHereYetDescription': {
    en: 'Add the first item and it will appear here.',
    ro: 'Adăugați primul element și va apărea aici.',
  },
  'general:saved': { en: 'Saved', ro: 'Salvat' },
  'localization:stateComplete': { en: 'Complete', ro: 'Complet' },
  'localization:stateDraft': { en: 'Ready, not published', ro: 'Gata, nepublicat' },
  'localization:stateIncomplete': {
    en: 'Incomplete {{filled}}/{{required}}',
    ro: 'Incomplet {{filled}}/{{required}}',
  },
  'localization:stateMissing': { en: 'Missing', ro: 'Lipsește' },
  'dashboard:widgetActionCreate': {
    en: 'Create {{label}}',
    ro: 'Creați {{label}}',
    ru: 'Создать {{label}}',
  },
  'dashboard:widgetActionDescriptionLabel': {
    en: 'Description',
    ro: 'Descriere',
    ru: 'Описание',
  },
  'dashboard:widgetActionKindCreate': {
    en: 'Create a document',
    ro: 'Creați un document',
    ru: 'Создать документ',
  },
  'dashboard:widgetActionKindGlobal': {
    en: 'Open a global',
    ro: 'Deschideți un element global',
    ru: 'Открыть глобальный элемент',
  },
  'dashboard:widgetActionKindLabel': {
    en: 'Action',
    ro: 'Acțiune',
    ru: 'Действие',
  },
  'dashboard:widgetActionKindList': {
    en: 'Open a list',
    ro: 'Deschideți o listă',
    ru: 'Открыть список',
  },
  'dashboard:widgetActionKindUrl': {
    en: 'Open an address',
    ro: 'Deschideți o adresă',
    ru: 'Открыть адрес',
  },
  'dashboard:widgetActionLabelLabel': {
    en: 'Label',
    ro: 'Etichetă',
    ru: 'Название',
  },
  'dashboard:widgetActionsLabel': {
    en: 'Actions',
    ro: 'Acțiuni',
    ru: 'Действия',
  },
  'dashboard:widgetActionUrlLabel': {
    en: 'Address',
    ro: 'Adresă',
    ru: 'Адрес',
  },
  'dashboard:widgetByCollection': {
    en: 'By collection',
    ro: 'Pe colecții',
    ru: 'По коллекциям',
  },
  'dashboard:widgetCounterDateFieldDescription': {
    en: 'Defaults to the creation date.',
    ro: 'Implicit, data creării.',
    ru: 'По умолчанию дата создания.',
  },
  'dashboard:widgetCounterDateFieldLabel': {
    en: 'Date field',
    ro: 'Câmp de dată',
    ru: 'Поле даты',
  },
  'dashboard:widgetCounterDaysLabel': {
    en: 'Only the last … days',
    ro: 'Doar ultimele … zile',
    ru: 'Только последние … дней',
  },
  'dashboard:widgetCounterDirectionFuture': {
    en: 'From today on',
    ro: 'De astăzi înainte',
    ru: 'Начиная с сегодня',
  },
  'dashboard:widgetCounterDirectionLabel': {
    en: 'Direction',
    ro: 'Direcție',
    ru: 'Направление',
  },
  'dashboard:widgetCounterDirectionPast': {
    en: 'In the past',
    ro: 'În trecut',
    ru: 'В прошлом',
  },
  'dashboard:widgetCounterLinkLabel': {
    en: 'Link the number to the list',
    ro: 'Numărul deschide lista',
    ru: 'Связать число со списком',
  },
  'dashboard:widgetCounterLocaleLabel': {
    en: 'Language',
    ro: 'Limbă',
    ru: 'Язык',
  },
  'dashboard:widgetCountersLabel': {
    en: 'Counters',
    ro: 'Contoare',
    ru: 'Счётчики',
  },
  'dashboard:widgetDrafts': {
    en: 'Drafts to publish',
    ro: 'Ciorne de publicat',
    ru: 'Черновики для публикации',
  },
  'dashboard:widgetDraftsIncludeGlobals': {
    en: 'Include globals',
    ro: 'Includeți elementele globale',
    ru: 'Включать глобальные элементы',
  },
  'dashboard:widgetNeedsAttention': {
    en: 'Needs attention',
    ro: 'Necesită atenție',
    ru: 'Требует внимания',
  },
  'dashboard:widgetNoActions': {
    en: 'Nothing to start here',
    ro: 'Nicio acțiune disponibilă',
    ru: 'Нет доступных действий',
  },
  'dashboard:widgetNoCounters': {
    en: 'No counters to show',
    ro: 'Niciun contor de afișat',
    ru: 'Нет счётчиков для показа',
  },
  'dashboard:widgetNothingToPublish': {
    en: 'Nothing to publish',
    ro: 'Nimic de publicat',
    ru: 'Нечего публиковать',
  },
  'dashboard:widgetOpensInNewTab': {
    en: 'Opens in a new tab',
    ro: 'Se deschide într-o filă nouă',
    ru: 'Откроется в новой вкладке',
  },
  'dashboard:widgetQuickActions': {
    en: 'Quick actions',
    ro: 'Acțiuni rapide',
    ru: 'Быстрые действия',
  },
  'dashboard:widgetSeeAll': {
    en: 'See all',
    ro: 'Afișați toate',
    ru: 'Показать все',
  },
  'dashboard:widgetStats': {
    en: 'At a glance',
    ro: 'Dintr-o privire',
    ru: 'Краткая сводка',
  },
}

const compare = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })

const addKey = ({ content, file, group, key, value }) => {
  const lines = content.split('\n')
  const start = lines.indexOf(`  ${group}: {`)
  const end = lines.indexOf('  },', start)
  if (start === -1 || end === -1) {
    throw new Error(`${file}: no "${group}" group`)
  }

  let insertAt = end
  for (let i = start + 1; i < end; i++) {
    const existing = /^ {4}(\w+):/.exec(lines[i])?.[1]
    if (existing === key) {
      return content
    }
    if (insertAt === end && existing && compare(existing, key) > 0) {
      insertAt = i
    }
  }

  lines.splice(insertAt, 0, `    ${key}: '${value}',`)
  return lines.join('\n')
}

const languages = path.join(source, 'languages')
for (const file of readdirSync(languages).filter((name) => /^[a-z]+\.ts$/i.test(name))) {
  const target = path.join(languages, file)
  let content = readFileSync(target, 'utf8')
  for (const [id, text] of Object.entries(strings)) {
    const [group, key] = id.split(':')
    const value = text[path.basename(file, '.ts')] ?? text.en
    content = addKey({ content, file, group, key, value })
  }
  writeFileSync(target, content)
}

const clientKeys = path.join(source, 'clientKeys.ts')
let keys = readFileSync(clientKeys, 'utf8')
for (const id of Object.keys(strings)) {
  if (!keys.includes(`'${id}',`)) {
    const [group] = id.split(':')
    keys = keys.replace(`  '${group}:`, `  '${id}',\n  '${group}:`)
  }
}
writeFileSync(clientKeys, keys)
