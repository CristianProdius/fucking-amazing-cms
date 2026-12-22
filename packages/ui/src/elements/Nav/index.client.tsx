'use client'

import type { NavPreferences } from 'payload'

import { getTranslation } from '@payloadcms/translations'
import { EntityType, formatAdminURL } from 'payload/shared'
import React, { Fragment } from 'react'

import type { groupNavItems } from '../../utilities/groupNavItems.js'

import { DocumentIcon } from '../../icons/Document/index.js'
import { useConfig } from '../../providers/Config/index.js'
import { usePathname } from '../../providers/RouterAdapter/index.js'
import { useTranslation } from '../../providers/Translation/index.js'
import { CollectionIcon } from '../CollectionIcon/index.js'
import { Link } from '../Link/index.js'
import { NavGroup } from '../NavGroup/index.js'

const baseClass = 'nav'

/**
 * @internal
 */
export const DefaultNavClient: React.FC<{
  /** Number to show beside a collection link, keyed by collection slug. Zero shows nothing. */
  badgeCounts?: Record<string, number>
  groups: ReturnType<typeof groupNavItems>
  navPreferences: NavPreferences
}> = ({ badgeCounts, groups, navPreferences }) => {
  const pathname = usePathname()

  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig()

  const { i18n, t } = useTranslation()

  return (
    <Fragment>
      {groups.map(({ entities, label }, key) => {
        return (
          <NavGroup isOpen={navPreferences?.groups?.[label]?.open} key={key} label={label}>
            {entities.map(({ slug, type, label }, i) => {
              let href: string
              let id: string

              if (type === EntityType.collection) {
                href = formatAdminURL({ adminRoute, path: `/collections/${slug}` })
                id = `nav-${slug}`
              }

              if (type === EntityType.global) {
                href = formatAdminURL({ adminRoute, path: `/globals/${slug}` })
                id = `nav-global-${slug}`
              }

              const isActive =
                pathname.startsWith(href) && ['/', undefined].includes(pathname[href.length])

              const linkClass = `${baseClass}__link${isActive ? ` ${baseClass}__link--selected` : ''}`

              const badgeCount = type === EntityType.collection ? (badgeCounts?.[slug] ?? 0) : 0

              return (
                <div className={`${baseClass}__link-wrapper`} key={i}>
                  <Link
                    aria-current={isActive ? (pathname === href ? 'page' : 'location') : undefined}
                    className={linkClass}
                    href={href}
                    id={id}
                    prefetch={false}
                  >
                    <span aria-hidden="true" className={`${baseClass}__link-icon`}>
                      {type === EntityType.collection ? (
                        <CollectionIcon
                          collectionSlug={slug}
                          placement="nav-link"
                          sizeVariant="small"
                        />
                      ) : (
                        <DocumentIcon size={16} />
                      )}
                    </span>
                    <span className={`${baseClass}__link-label`}>
                      {getTranslation(label, i18n)}
                    </span>
                    {badgeCount > 0 && (
                      <span className={`${baseClass}__link-badge`}>
                        <span aria-hidden="true">{badgeCount}</span>
                        <span className="sr-only">
                          {t('general:newItemsCount', { count: badgeCount })}
                        </span>
                      </span>
                    )}
                  </Link>
                </div>
              )
            })}
          </NavGroup>
        )
      })}
    </Fragment>
  )
}
