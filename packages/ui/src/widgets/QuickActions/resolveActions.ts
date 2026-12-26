import type { LabelFunction, StaticLabel } from 'payload'

import { formatAdminURL } from 'payload/shared'

export type ActionKind = 'create' | 'global' | 'list' | 'url'

export type ConfiguredAction = {
  collection?: string
  description?: string
  global?: string
  kind: ActionKind
  label?: string
  url?: string
}

type Label = LabelFunction | StaticLabel

/** A label that is either fixed text or a translation key with a `label` variable. */
export type ActionLabel = { key?: 'dashboard:widgetActionCreate'; label: Label }

export type ResolvedAction = {
  description?: string
  href: string
  kind: ActionKind
  label: ActionLabel
}

type Permissions = {
  collections?: Record<string, { create?: unknown; read?: unknown } | undefined>
  globals?: Record<string, { read?: unknown } | undefined>
}

/** Web, mail and phone addresses, and paths on this site. Anything else, such as `javascript:`, is dropped. */
const allowedURL = /^(?:https?:|mailto:|tel:|\/)/i

export function resolveActions({
  adminRoute,
  collections,
  configured,
  globals,
  permissions,
  visible,
}: {
  adminRoute: string
  collections: Array<{ labels: { plural: Label; singular: Label }; slug: string }>
  configured: ConfiguredAction[]
  globals: Array<{ label: Label; slug: string }>
  permissions: Permissions
  /** Collections not hidden from this user. */
  visible: string[]
}): ResolvedAction[] {
  const canCreate = (slug: string) =>
    visible.includes(slug) && !!permissions.collections?.[slug]?.create
  const canRead = (slug: string) =>
    visible.includes(slug) && !!permissions.collections?.[slug]?.read
  const byCollection = new Map(collections.map((c) => [c.slug, c]))
  const byGlobal = new Map(globals.map((g) => [g.slug, g]))

  if (configured.length === 0) {
    return collections
      .filter(({ slug }) => canCreate(slug))
      .slice(0, 3)
      .map(({ slug, labels }) => ({
        href: formatAdminURL({ adminRoute, path: `/collections/${slug}/create` }),
        kind: 'create' as const,
        label: { key: 'dashboard:widgetActionCreate', label: labels.singular },
      }))
  }

  return configured.flatMap((action): ResolvedAction[] => {
    const own = action.label ? { label: action.label } : undefined
    switch (action.kind) {
      case 'create': {
        const collection = action.collection && byCollection.get(action.collection)
        if (!collection || !canCreate(collection.slug)) {
          return []
        }
        return [
          {
            description: action.description,
            href: formatAdminURL({ adminRoute, path: `/collections/${collection.slug}/create` }),
            kind: 'create',
            label: own ?? {
              key: 'dashboard:widgetActionCreate',
              label: collection.labels.singular,
            },
          },
        ]
      }
      case 'global': {
        const global = action.global && byGlobal.get(action.global)
        if (!global || !permissions.globals?.[global.slug]?.read) {
          return []
        }
        return [
          {
            description: action.description,
            href: formatAdminURL({ adminRoute, path: `/globals/${global.slug}` }),
            kind: 'global',
            label: own ?? { label: global.label },
          },
        ]
      }
      case 'list': {
        const collection = action.collection && byCollection.get(action.collection)
        if (!collection || !canRead(collection.slug)) {
          return []
        }
        return [
          {
            description: action.description,
            href: formatAdminURL({ adminRoute, path: `/collections/${collection.slug}` }),
            kind: 'list',
            label: own ?? { label: collection.labels.plural },
          },
        ]
      }
      case 'url': {
        const url = action.url?.trim()
        if (!url || !allowedURL.test(url)) {
          return []
        }
        return [
          {
            description: action.description,
            href: url,
            kind: 'url',
            label: own ?? { label: url },
          },
        ]
      }
      default:
        return []
    }
  })
}
