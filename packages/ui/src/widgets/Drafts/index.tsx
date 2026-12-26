import type { PayloadRequest, WidgetServerProps } from 'payload'

import { getTranslation } from '@payloadcms/translations'
import { formatAdminURL, hasDraftsEnabled, hasLocalizeStatusEnabled } from 'payload/shared'
import React from 'react'

import type { WidgetLink, WidgetListItem } from '../WidgetCard/index.js'

import { formatRelativeDate, getRelativeTimeFormat } from '../../utilities/formatRelativeDate.js'
import { getVisibleEntities } from '../../utilities/getVisibleEntities.js'
import {
  WidgetCard,
  WidgetError,
  WidgetLinks,
  WidgetList,
  WidgetSection,
} from '../WidgetCard/index.js'
import './index.css'
import { draftListQuery, draftLocales, draftWhere, editorOf, firstText } from './draftLocales.js'

type DraftsData = {
  collections?: string[]
  includeGlobals?: boolean
  limit?: number
}

type Draft = {
  editor?: string
  href: string
  key: string
  /** The languages in draft; empty when the status is not localized. */
  locales: string[]
  title: string
  updatedAt: string
}

type EntityDrafts = {
  drafts: Draft[]
  links: WidgetLink[]
  /** Documents with a draft, each counted once however many languages wait. */
  total: number
}

const withLocale = (locale: string | undefined) => (locale ? `?locale=${locale}` : '')

const localeChip = (locale: string) => ({ label: locale.toUpperCase() })

async function loadCollection({
  slug,
  limit,
  locales,
  req,
}: {
  limit: number
  locales: string[]
  req: PayloadRequest
  slug: string
}): Promise<EntityDrafts> {
  const { i18n, payload, user } = req
  const { config } = payload.collections[slug]
  const localized = hasLocalizeStatusEnabled(config)
  const titleField = config.admin.useAsTitle || 'id'
  const adminRoute = payload.config.routes.admin
  // `draft: true` reads the latest version, so a published document with newer changes counts too.
  // `payload.count` cannot do that: it only sees the published row.
  const shared = { collection: slug, draft: true, overrideAccess: false, user } as const

  const [page, ...perLocale] = await Promise.all([
    payload.find({
      ...shared,
      depth: 1,
      limit,
      locale: 'all',
      select: {
        _status: true,
        [titleField]: true,
        updatedAt: true,
        updatedBy: true,
        updatedByName: true,
      },
      sort: '-updatedAt',
      where: draftWhere(localized, locales),
    }),
    ...(localized ? locales : []).map((locale) =>
      payload.find({
        ...shared,
        depth: 0,
        limit: 1,
        select: { updatedAt: true },
        where: draftWhere(true, [locale]),
      }),
    ),
  ])

  const label = getTranslation(config.labels.plural, i18n)
  const numberFormat = new Intl.NumberFormat(i18n.language)
  const counts: { locale?: string; total: number }[] = localized
    ? locales.map((locale, index) => ({ locale, total: perLocale[index].totalDocs }))
    : [{ total: page.totalDocs }]

  return {
    drafts: page.docs.map((result) => {
      const doc = result as Record<string, unknown>
      const inDraft = localized ? draftLocales(doc._status, locales) : []
      return {
        editor: editorOf(doc),
        href: formatAdminURL({
          adminRoute,
          path: `/collections/${slug}/${result.id}${withLocale(inDraft[0])}`,
        }),
        key: `${slug}-${result.id}`,
        locales: inDraft,
        title:
          titleField === 'id'
            ? String(result.id)
            : (firstText(doc[titleField], inDraft[0], locales) ?? i18n.t('general:untitled')),
        updatedAt: doc.updatedAt as string,
      }
    }),
    links: counts
      .filter(({ total }) => total > 0)
      .map(({ locale, total }) => ({
        chip: locale ? localeChip(locale) : undefined,
        href: formatAdminURL({
          adminRoute,
          path: `/collections/${slug}${draftListQuery(locale)}`,
        }),
        label: `${label}: ${numberFormat.format(total)}`,
      })),
    total: page.totalDocs,
  }
}

async function loadGlobal({
  slug,
  locales,
  req,
}: {
  locales: string[]
  req: PayloadRequest
  slug: string
}): Promise<EntityDrafts | null> {
  const { i18n, payload, user } = req
  const config = payload.globals.config.find((global) => global.slug === slug)
  const doc = (await payload.findGlobal({
    slug,
    depth: 1,
    draft: true,
    locale: 'all',
    overrideAccess: false,
    select: { _status: true, updatedAt: true, updatedBy: true, updatedByName: true },
    user,
  })) as Record<string, unknown>
  const localized = hasLocalizeStatusEnabled(config)
  const inDraft = localized ? draftLocales(doc._status, locales) : []

  // A global that was never saved has no date.
  if (!doc.updatedAt || (localized ? inDraft.length === 0 : doc._status !== 'draft')) {
    return null
  }

  const label = getTranslation(config.label, i18n)
  const getHref = (locale?: string) =>
    formatAdminURL({
      adminRoute: payload.config.routes.admin,
      path: `/globals/${slug}${withLocale(locale)}`,
    })

  return {
    drafts: [
      {
        editor: editorOf(doc),
        href: getHref(inDraft[0]),
        key: `global-${slug}`,
        locales: inDraft,
        title: label,
        updatedAt: doc.updatedAt as string,
      },
    ],
    links: localized
      ? inDraft.map((locale) => ({ chip: localeChip(locale), href: getHref(locale), label }))
      : [{ href: getHref(), label }],
    total: 1,
  }
}

/**
 * Documents and globals waiting to be published.
 *
 * @internal - may change or be removed without a major version bump
 */
export async function DraftsWidget({
  permissions,
  req,
  widgetData,
}: WidgetServerProps<{ data?: DraftsData }>) {
  const { i18n, payload } = req
  const title = i18n.t('dashboard:widgetDrafts')
  const locales = payload.config.localization ? payload.config.localization.localeCodes : []
  const limit = Math.min(Math.max(Math.floor(widgetData?.limit ?? 5), 1), 25)
  const visible = getVisibleEntities({ req })
  const selected = widgetData?.collections
  const collections = visible.collections.filter(
    (slug) =>
      (!selected?.length || selected.includes(slug)) &&
      permissions?.collections?.[slug]?.read &&
      hasDraftsEnabled(payload.collections[slug].config),
  )
  const globals =
    widgetData?.includeGlobals === false
      ? []
      : payload.globals.config
          .filter(
            (global) =>
              visible.globals.includes(global.slug) &&
              permissions?.globals?.[global.slug]?.read &&
              hasDraftsEnabled(global),
          )
          .map((global) => global.slug)

  let results: EntityDrafts[]

  try {
    results = (
      await Promise.all([
        ...collections.map((slug) => loadCollection({ slug, limit, locales, req })),
        ...globals.map((slug) => loadGlobal({ slug, locales, req })),
      ])
    ).filter((result) => result !== null)
  } catch (err) {
    payload.logger.error({ err, msg: 'DraftsWidget: could not load the drafts' })

    return (
      <WidgetCard className="drafts-widget" title={title}>
        <WidgetError text={i18n.t('dashboard:widgetQueryError')} />
      </WidgetCard>
    )
  }

  const relativeTimeFormat = getRelativeTimeFormat(i18n.language)
  const total = results.reduce((sum, result) => sum + result.total, 0)
  const links = results.flatMap((result) => result.links)
  const items: WidgetListItem[] = results
    .flatMap((result) => result.drafts)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit)
    .map((draft) => ({
      chips: draft.locales.length > 0 ? draft.locales.map(localeChip) : undefined,
      href: draft.href,
      key: draft.key,
      main: <span className="widget-card__row-title">{draft.title}</span>,
      meta: (
        <React.Fragment>
          {draft.editor ? (
            <React.Fragment>
              <span className="drafts-widget__editor">{draft.editor}</span>
              <span aria-hidden="true">·</span>
            </React.Fragment>
          ) : null}
          <time className="drafts-widget__date" dateTime={draft.updatedAt}>
            {formatRelativeDate({ relativeTimeFormat, value: draft.updatedAt })}
          </time>
        </React.Fragment>
      ),
    }))

  return (
    <WidgetCard
      className="drafts-widget"
      count={total}
      countLabel={new Intl.NumberFormat(i18n.language).format(total)}
      eyebrow={total > 0 ? i18n.t('dashboard:widgetNeedsAttention') : undefined}
      title={title}
    >
      <WidgetList emptyMessage={i18n.t('dashboard:widgetNothingToPublish')} items={items} />
      {links.length > 0 ? (
        <WidgetSection title={i18n.t('dashboard:widgetByCollection')}>
          <WidgetLinks links={links} />
        </WidgetSection>
      ) : null}
    </WidgetCard>
  )
}
