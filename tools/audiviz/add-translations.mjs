// Adds the AudiViz admin strings to every core language file and to the client keys.
//
//   node tools/audiviz/add-translations.mjs
//
// Romanian gets its own text. The other languages get the English text, because the types require
// every key in every file and this fork ships the admin in Romanian and English only.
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
    content = addKey({ content, file, group, key, value: file === 'ro.ts' ? text.ro : text.en })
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
