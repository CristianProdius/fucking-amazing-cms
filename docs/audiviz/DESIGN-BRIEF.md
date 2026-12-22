# AudiViz admin: design brief

For the design artifact that Casey reviews before any admin UI is built. The artifact should show the five screens listed at the end, in Romanian, in light mode, with one dark and one high-contrast example.

## Who uses it

A small Moldovan NGO team that publishes in Romanian, Russian and English. They are not technical and do not use the admin every day. They write news, edit pages, upload PDF reports and answer contact messages. Some may use a keyboard only, a screen reader or large text.

They should be able to answer three questions without help: what needs my attention, is this text translated, and is this live on the site.

## Principles

1. Use the editor's words. No "collection", "slug", "global" or "locale" on screen.
2. One publish status and one translation status, shown the same way everywhere.
3. Show what the current task needs. Put rare options on a second tab.
4. Every empty screen says what belongs there and offers one action.
5. Never use colour alone. Every status has an icon and a word.

## Romanian wording

- Address the editor formally, with the „dumneavoastră” verb forms: „Publicați”, „Salvați”, „Încărcați”. Payload's own button „Publicați în română” already does this. Strings in the informal form need changing, including some in our own planned overrides, such as „Salvează ciorna”, which becomes „Salvați ciorna”.
- A draft is always „Ciornă”. Stock Payload says „Proiect”, which here means a project, so the AudiViz CMS overrides those strings (plan 02, `romanianOverrides`). The artifact never shows „Salvați proiectul”.
- Published content with newer edits is always „Modificat”. Stock Payload says „Schimbat” in the editor (`version:changed`) and „Proiect (are versiune publicată)” in the list (`version:draftHasPublishedVersion`). Set both to „Modificat” in the same overrides, or use our own status cell in the list.

## Navigation

Five groups, in this order:

| English           | Romanian             | Contains                              |
| ----------------- | -------------------- | ------------------------------------- |
| Website           | Site web             | Pages, projects, header and footer    |
| Blog              | Blog                 | News articles                         |
| Media & Documents | Media și documente   | Images, documents                     |
| People & Leads    | Persoane și contacte | Contact messages, newsletter sign-ups |
| Settings          | Setări               | Users                                 |

- Each link has an icon and a label. Contact messages also shows the number of new ones.
- The current page is marked with more than colour.
- The learning platform collections (courses, lessons, missions) are not in the five groups. Show where a sixth group would go, so we can decide.

## Dashboard: "Needs attention" / „Necesită atenție”

A list of tasks, not statistics. Each widget shows a count, the three newest items and a link to the filtered list.

| Widget                                    | Romanian title         | Shows                                                                  | Data it needs                                                                                                                                                                                     |
| ----------------------------------------- | ---------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New contact messages and newsletter leads | Mesaje și abonări noi  | Name, date, first line of the message                                  | Messages already have a status: New, Read, Responded, Spam. Newsletter sign-ups have none that means "new" (theirs is Subscribed, Unsubscribed or Bounced), so count them by date or add a marker |
| Drafts awaiting publish                   | Ciorne de publicat     | Title, who edited last, when                                           | Built in for news, pages, and the header and footer; the last editor is stored but hidden by default. Projects have no drafts yet                                                                 |
| Untranslated content                      | Conținut netradus      | One count for Russian and one for English; title and missing language  | Completeness per language, computed on save                                                                                                                                                       |
| Missing SEO fields                        | Câmpuri SEO lipsă      | Pages and articles without a search title, description or social image | The SEO fields below                                                                                                                                                                              |
| Documents to check                        | Documente de verificat | Documents that expire within 30 days or have no summary                | The new documents library, with a summary and an optional expiry date                                                                                                                             |

- When a widget has nothing to show it says "Nothing needs attention" / „Nimic de rezolvat”.
- Above the widgets, three quick actions: "Write an article" / „Scrieți un articol”, "Edit a page" / „Editați o pagină”, "Upload a document" / „Încărcați un document”.
- The design must work with one widget and with all five.

## Editor

### Header

Title, publish status, language chips, then the autosave state and Publish.

News, pages, and the header and footer save themselves one second after a change, so Payload hides the Save draft button there. Show „Se salvează…” while saving and „Salvat” afterwards. Stock Payload shows only the first, as „Salvare...”; „Salvat” needs our own component. If the team prefers a button, `showSaveDraftButton: true` in the autosave settings brings it back, as „Salvați ciorna”.

The Publish button names the language it publishes, for example „Publicați în română”, because Payload 4 publishes the active language by default.

### Language chips

One chip per language, always in the order `RO · RU · EN`. A chip opens the document in that language.

| State        | English              | Romanian         | Meaning                                                  |
| ------------ | -------------------- | ---------------- | -------------------------------------------------------- |
| Missing      | Missing              | Lipsește         | No required text in this language. Visitors see Romanian |
| Incomplete   | Incomplete 3/5       | Incomplet 3/5    | Some required fields are filled in                       |
| Draft        | Ready, not published | Gata, nepublicat | Complete but not live                                    |
| Published    | Published            | Publicat         | Live                                                     |
| Changed      | Changed              | Modificat        | Live, with newer unpublished edits                       |
| Needs review | Needs review         | De revizuit      | The Romanian text changed after this translation         |

Show all six states, at the full size used in the editor and the small size used in lists.

### Tabs

1. **Content / Conținut**: the fields and page sections.
2. **SEO**: everything below, for the current language. A plain checklist sits on top: "Title ✓, Description missing, Social image missing". No numeric score.
3. **Translations / Traduceri**: one row per language with its state and a "Start from Romanian" / „Porniți de la română” action. Translating shows the Romanian text beside the field, so nobody has to switch tabs to compare. We have not yet assessed what this costs to build.

SEO tab fields:

| Field                                                  | Per language | If empty                         |
| ------------------------------------------------------ | ------------ | -------------------------------- |
| Search title                                           | Yes          | The page title                   |
| Search description                                     | Yes          | The article description          |
| Social image                                           | Yes          | The main image                   |
| Social title and description (optional)                | Yes          | The search title and description |
| Hide from search engines                               | Yes          | Off                              |
| Original address, for republished content              | Yes          | This page                        |
| Content type for search engines                        | No           | Automatic                        |
| Focus keyword (a note for the editor, never published) | Yes          | Empty                            |

### Live preview

- The preview stays open beside the form on wide screens and follows the language being edited.
- It has phone and desktop widths, and can be collapsed.
- Below 1024px it becomes a button that opens the preview full screen.
- Show the split at 1440px and at 1024px. The form must stay comfortable to use in both. Stock Payload gives the form 40% and the preview 60%, and at 1024px and below the preview hides the form.

### Sidebar

Only the web address, the publish date and the language states. If the preview leaves no room for a sidebar, propose where these go.

## Lists

- Columns: title, publish status chip, language chips, last edited by, last edited.
- Publish status is stored per language. The list shows it for the language being viewed, and the language chips show the rest.
- Publish status has three values: Draft / Ciornă, Published / Publicat, Changed / Modificat (see Romanian wording). Projects only have the first two until we turn on drafts for them.
- Saved views above the table: "All" / „Toate”, "Needs translation" / „De tradus”, "Drafts" / „Ciorne”, "Published" / „Publicate”.
- Dates read `22 decembrie 2026, 15:05`.
- Show the normal list, the empty list, and a search without results.

## Documents library

PDFs such as annual reports, financial statements and brochures. One record is one file, so a report in three languages is three linked records. This library is new: today the CMS accepts images only.

- Default view is a grid with the cover page, title, year, type, file language and size. A table view is one click away.
- Filters: type, year, file language.
- Upload by dropping files on the page. After the upload the editor fills in title, summary, type, year and file language on one short form.
- Warnings on the card: no summary, expires soon, accessibility not checked.
- The detail screen shows the PDF beside its fields.
- File language and content language are different things. Label them so nobody mixes them up.

## Brand

Values from the AudiViz website (`apps/web/tailwind.config.ts`, `apps/web/src/app/globals.css`, `apps/web/src/app/layout.tsx`):

| Token            | Value                           | Contrast                          |
| ---------------- | ------------------------------- | --------------------------------- |
| Primary purple   | `#9747FF`                       | 4.51:1 on white, 4.28:1 on cream  |
| Purple, hover    | `#8A35FF`                       | 5.21:1 on white                   |
| Purple, dark     | `#6D28D9`                       | 7.10:1 on white                   |
| Navy             | `#1E3A8A`                       | 10.36:1 on white, 9.84:1 on cream |
| Navy, hover      | `#2A337E`                       | 11.21:1 on white                  |
| Cream background | `#FAF9F6`                       |                                   |
| Font             | Geist, with Geist Mono for code |                                   |

- `#9747FF` only just passes for text on white and fails on cream. Use it for button backgrounds with white text and for the focus ring. Use `#6D28D9` for purple text, links and icons.
- On dark backgrounds neither purple is readable as text (3.10:1 and 1.97:1 on `#2C2C2C`, the stock dark page background). Propose a lighter purple for dark mode, for the focus ring too: `#9747FF` is only 2.60:1 on `#383838`, the stock dark panel.
- Body text in the admin is 12px in stock Payload 4. Propose a larger base size, at least 14px.
- The admin is a working tool. Use purple for the main action and the current item, not for large areas.

## Accessibility

The target is WCAG 2.2 AA.

- Text contrast is at least 4.5:1. Controls, icons and focus rings are at least 3:1.
- Click targets are at least 24×24px. The website uses 44px; use that for primary actions.
- The website's focus ring is 3px with a 2px offset. Use the same one here. Stock Payload uses 1px, and text fields show focus only by changing their border colour, so design the focused field as well.
- The focused field or button must stay visible. Sticky headers, the control bar and the preview must not cover it (WCAG 2.2, 2.4.11 Focus Not Obscured).
- Everything works from the keyboard. Moving a page section must have buttons as well as dragging.
- The page still works at 200% text size and at 320px width.
- The website offers a dyslexia-friendly font (OpenDyslexic) and several high-contrast modes. The layout must survive a wider font, so leave room in chips and buttons.
- The admin follows the system settings. With `prefers-contrast: more` it uses its high-contrast palette; Payload 4 already does this and has a switch on the account page, which then overrides the system setting. With `prefers-reduced-motion: reduce` it has no sliding or fading; stock Payload only covers drawers and loading states, so we must cover the rest.

## Tokens the theme maps onto

The theme sets these CSS variables from `packages/ui/src/css/`. Name the design's colours so that each maps to one of them.

| Purpose                  | Variables                                                                                                                                                                                       | Proposed light value                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Main action              | `--color-bg-brand`, `--color-bg-brand-hover`, `--color-bg-brand-pressed`                                                                                                                        | `#9747FF`, `#8A35FF`, `#6D28D9`                  |
| Text on the main action  | `--color-text-onbrand`, `--color-icon-onbrand`                                                                                                                                                  | `#FFFFFF`                                        |
| Soft brand background    | `--color-bg-brand-tertiary`, `--color-bg-brand-tertiary-hover`                                                                                                                                  | Design decides                                   |
| Brand text and icons     | `--color-text-brand`, `--color-icon-brand`                                                                                                                                                      | `#6D28D9`                                        |
| Current or selected item | `--color-bg-selected`, `--color-bg-selected-hover`, `--color-bg-selected-strong`, `--color-text-selected`, `--color-icon-selected`, `--color-border-selected`, `--color-border-selected-strong` | Design decides                                   |
| Focus ring               | `--accessibility-focus-color`, `--accessibility-outline`, `--accessibility-outline-offset`                                                                                                      | `#9747FF`, `3px solid` in that colour, 2px       |
| Page and panels          | `--color-bg`, `--color-bg-secondary`, `--color-bg-tertiary`, `--color-bg-elevated`, `--color-bg-menu`                                                                                           | Design decides                                   |
| Text                     | `--color-text`, `--color-text-secondary`, `--color-text-tertiary`, `--color-text-disabled`                                                                                                      | Design decides                                   |
| Lines                    | `--color-border`, `--color-border-strong`, `--color-border-control`                                                                                                                             | Design decides                                   |
| Published                | `--color-bg-success-tertiary`, `--color-text-success`, `--color-icon-success`                                                                                                                   | Design decides                                   |
| Changed, needs review    | `--color-bg-warning-tertiary`, `--color-text-warning`, `--color-icon-warning`                                                                                                                   | Design decides                                   |
| Missing, error           | `--color-bg-danger-tertiary`, `--color-text-danger`, `--color-icon-danger`                                                                                                                      | Design decides                                   |
| Fields                   | `--field-color-bg`, `--field-color-border`, `--field-color-border-hover`, `--field-color-border-focus`, `--field-color-label`, `--field-color-description`, `--field-color-error-text`          | Design decides                                   |
| Fonts                    | `--text-body-family`, `--text-heading-family`, `--text-mono-family`, `--font-family-sans`, `--font-family-mono`                                                                                 | Geist for body and headings, Geist Mono for code |
| Text sizes               | `--text-body-{small,medium,large,xl,2xl}-font-size`, `--text-heading-{small,medium,large,xl,2xl,3xl,4xl}-font-size`, each with `-line-height`, `-font-weight` and `-letter-spacing`             | Design decides                                   |
| Spacing                  | `--spacer-0`, `--spacer-1`, `--spacer-1-5`, `--spacer-2`, `--spacer-2-5`, `--spacer-3`, `--spacer-4`, `--spacer-5`, `--spacer-6` (0, 4, 6, 8, 12, 16, 24, 32, 40px)                             | Keep                                             |
| Layout                   | `--nav-width` (275px), `--doc-sidebar-width` (325px), `--gutter-h`                                                                                                                              | Design decides                                   |
| Corners                  | `--radius-small`, `--radius-chip`, `--radius-medium`, `--radius-large`, `--radius-full`                                                                                                         | Design decides                                   |
| Control size             | `--button-height`, `--button-radius`, `--control-height`, `--field-min-height-medium`, `--field-min-height-large`                                                                               | Design decides                                   |
| Shadows                  | `--elevation-100-canvas`, `--elevation-300-tooltip`, `--elevation-400-menu-panel`, `--elevation-500-modal-window`                                                                               | Keep                                             |

Rules for the theme:

- Set the variables for `[data-theme='light']` and `[data-theme='dark']`. Do not use `--ramp-*` variables; they are Payload's raw palette.
- Payload's variables are in `@layer payload-default`, and CSS outside a layer always wins over them. A theme written outside a layer would therefore also replace the high-contrast palette under `html[data-enhanced-contrast]`. The theme must set high-contrast values too.
- Geist needs no change in the fork. The AudiViz CMS will load it and pass its class through `htmlProps` on `RootLayout`. The theme then sets `--font-family-sans`, `--text-heading-family`, `--font-family-mono` and `--text-mono-family` on `html[data-theme]`; headings do not follow the first one.
- Ordinary popup menus use `--color-bg-elevated`. `--color-bg-menu` belongs to the dark popup style: it is `#1E1E1E` in both modes and carries light text (`--color-text-ontooltip`), so keep it dark.
- Breakpoints are 400, 768, 1024 and 1440px.

## What is easy and what is not

`docs/audiviz/ADMIN-MAP.md` has the details. Nothing here limits the design; it shows where a choice costs more.

- **Configuration only**: fonts and colours, dashboard widgets, the publish status chip, language chips as a list column, the text and action of empty lists, saved views, the Content, SEO and Translations tabs, and language chips in the editor's control bar.
- **Our own navigation component or a small patch**: icons, counts and a fixed group order.
- **A change in the fork**: language chips beside the title, a badge on a tab, translation progress in the language switcher, how the preview shares the screen with the form, the contents of a grid card, empty states inside folder views and related-item tables, the order of the document controls (the editor header above), and the bulk upload flow (the short form after an upload in the documents library).
- **Not assessed yet**: the Romanian text beside each field while translating.

## What the artifact shows

1. Dashboard, with all five widgets and with nothing to do.
2. Pages list, with chips and saved views.
3. Page editor, on the Content tab with the preview open.
4. Page editor, on the Translations tab.
5. Documents library, in the grid view.

Plus one sheet with every chip state, button and field, in light, dark and high contrast.

## Questions for Casey

1. Does the team translate its own texts, or does somebody review translations? This decides whether "Needs review" is worth building.
2. Who answers contact messages, and do the existing statuses (New, Read, Responded, Spam) match how they work?
3. Do any documents really expire?
4. Should the learning platform be in the same admin?
