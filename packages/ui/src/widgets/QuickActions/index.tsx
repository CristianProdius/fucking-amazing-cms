import type { WidgetServerProps } from 'payload'

import { getTranslation } from '@payloadcms/translations'
import React from 'react'

import type { ConfiguredAction, ResolvedAction } from './resolveActions.js'

import { DocumentIcon } from '../../icons/Document/index.js'
import { GearIcon } from '../../icons/Gear/index.js'
import { NewTabIcon } from '../../icons/NewTab/index.js'
import { PlusIcon } from '../../icons/Plus/index.js'
import { getVisibleEntities } from '../../utilities/getVisibleEntities.js'
import { WidgetCard, WidgetEmpty } from '../WidgetCard/index.js'
import './index.css'
import { resolveActions } from './resolveActions.js'

type QuickActionsData = {
  actions?: ConfiguredAction[]
}

const icons: Record<ResolvedAction['kind'], React.ComponentType> = {
  create: PlusIcon,
  global: GearIcon,
  list: DocumentIcon,
  url: NewTabIcon,
}

/**
 * @internal - may change or be removed without a major version bump
 */
export function QuickActionsWidget({
  permissions,
  req,
  widgetData,
}: WidgetServerProps<{ data?: QuickActionsData }>) {
  const { i18n, payload } = req
  const { admin: adminRoute } = payload.config.routes
  const title = i18n.t('dashboard:widgetQuickActions')
  const visible = getVisibleEntities({ req })
  const actions = resolveActions({
    adminRoute,
    collections: payload.config.collections.map(({ slug, labels }) => ({ slug, labels })),
    configured: widgetData?.actions ?? [],
    globals: payload.config.globals
      .filter(({ slug }) => visible.globals.includes(slug))
      .map(({ slug, label }) => ({ slug, label })),
    permissions: permissions ?? {},
    visible: visible.collections,
  })

  return (
    <WidgetCard className="quick-actions-widget" title={title}>
      {actions.length === 0 ? (
        <WidgetEmpty text={i18n.t('dashboard:widgetNoActions')} />
      ) : (
        <nav aria-label={title}>
          <ul className="quick-actions-widget__tiles">
            {actions.map((action, index) => {
              const Icon = icons[action.kind]
              const label = action.label.key
                ? i18n.t(action.label.key, { label: getTranslation(action.label.label, i18n) })
                : getTranslation(action.label.label, i18n)
              return (
                <li key={`${index}-${action.href}`}>
                  <a
                    className="quick-actions-widget__tile"
                    href={action.href}
                    rel={action.kind === 'url' ? 'noreferrer' : undefined}
                    target={action.kind === 'url' ? '_blank' : undefined}
                  >
                    <span className="quick-actions-widget__icon">
                      <Icon />
                    </span>
                    <span className="quick-actions-widget__text">
                      <span className="quick-actions-widget__label">{label}</span>
                      {action.description ? (
                        <span className="quick-actions-widget__description">
                          {action.description}
                        </span>
                      ) : null}
                      {action.kind === 'url' ? (
                        <span className="sr-only"> {i18n.t('dashboard:widgetOpensInNewTab')}</span>
                      ) : null}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
    </WidgetCard>
  )
}
