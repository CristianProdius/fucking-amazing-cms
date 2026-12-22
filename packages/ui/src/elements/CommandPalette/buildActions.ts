import type { I18nClient } from '@payloadcms/translations'
import type {
  ClientCollectionConfig,
  ClientGlobalConfig,
  SanitizedPermissions,
  VisibleEntities,
} from 'payload'

import { getTranslation } from '@payloadcms/translations'
import { formatAdminURL } from 'payload/shared'

import type { CommandPaletteAction, CommandPaletteGroup } from './types.js'

import { isNavEntityVisible } from '../../utilities/isNavEntityVisible.js'

type BuildActionsArgs = {
  adminRoute: string
  collections: ClientCollectionConfig[]
  globals: ClientGlobalConfig[]
  i18n: I18nClient
  permissions: SanitizedPermissions
  visibleEntities: VisibleEntities
}

/**
 * Derives the grouped command-palette action list from the client config and the
 * current user's permissions. Respects entity visibility (parity with the nav):
 * entities hidden via `admin.hidden` are excluded when `visibleEntities` is provided.
 * Entities are grouped by `admin.group`, in the order the nav shows them. Entities without a
 * group come first, under "Collections" and "Globals".
 */
export function buildActions({
  adminRoute,
  collections,
  globals,
  i18n,
  permissions,
  visibleEntities,
}: BuildActionsArgs): CommandPaletteGroup[] {
  const ungroupedCollections: CommandPaletteGroup = {
    actions: [],
    label: i18n.t('general:collections'),
  }
  const ungroupedGlobals: CommandPaletteGroup = { actions: [], label: i18n.t('general:globals') }
  const groups: CommandPaletteGroup[] = [ungroupedCollections, ungroupedGlobals]

  const addAction = ({
    action,
    adminGroup,
    fallback,
  }: {
    action: CommandPaletteAction
    adminGroup: ClientCollectionConfig['admin']['group']
    fallback: CommandPaletteGroup
  }) => {
    if (!adminGroup) {
      fallback.actions.push(action)
      return
    }

    const label = getTranslation(adminGroup, i18n)
    const existing = groups.find((group) => group.label === label)

    if (existing) {
      existing.actions.push(action)
    } else {
      groups.push({ actions: [action], label })
    }
  }

  for (const entity of collections) {
    const entityPermissions = permissions?.collections?.[entity.slug]

    if (
      !isNavEntityVisible({ adminGroup: entity.admin.group, entityPermissions }) ||
      (visibleEntities?.collections && !visibleEntities.collections.includes(entity.slug))
    ) {
      continue
    }

    addAction({
      action: {
        id: `collection-${entity.slug}`,
        type: 'collection',
        createHref: entityPermissions?.create
          ? formatAdminURL({ adminRoute, path: `/collections/${entity.slug}/create` })
          : undefined,
        href: formatAdminURL({ adminRoute, path: `/collections/${entity.slug}` }),
        label: getTranslation(entity.labels.plural, i18n),
      },
      adminGroup: entity.admin.group,
      fallback: ungroupedCollections,
    })
  }

  for (const entity of globals) {
    if (
      !isNavEntityVisible({
        adminGroup: entity.admin.group,
        entityPermissions: permissions?.globals?.[entity.slug],
      }) ||
      (visibleEntities?.globals && !visibleEntities.globals.includes(entity.slug))
    ) {
      continue
    }

    addAction({
      action: {
        id: `global-${entity.slug}`,
        type: 'global',
        href: formatAdminURL({ adminRoute, path: `/globals/${entity.slug}` }),
        label: getTranslation(entity.label, i18n),
      },
      adminGroup: entity.admin.group,
      fallback: ungroupedGlobals,
    })
  }

  return groups.filter((group) => group.actions.length > 0)
}
