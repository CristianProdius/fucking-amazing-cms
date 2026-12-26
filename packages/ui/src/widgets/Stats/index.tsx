import type { TypedLocale, WidgetServerProps } from 'payload'

import { getTranslation } from '@payloadcms/translations'
import React from 'react'

import type { ConfiguredCounter } from './buildCounter.js'

import { getVisibleEntities } from '../../utilities/getVisibleEntities.js'
import { getCollectionFieldPaths } from '../CollectionQuery/getCollectionFieldPaths.js'
import { WidgetCard, WidgetEmpty } from '../WidgetCard/index.js'
import './index.css'
import { buildCounterQuery, listURL } from './buildCounter.js'

type StatsData = {
  counters?: ConfiguredCounter[]
}

type Counter = {
  href?: string
  key: string
  label: string
  value: null | number
}

/**
 * @internal - may change or be removed without a major version bump
 */
export async function StatsWidget({
  permissions,
  req,
  widgetData,
}: WidgetServerProps<{ data?: StatsData }>) {
  const { i18n, payload, user } = req
  const adminRoute = payload.config.routes.admin
  const visible = getVisibleEntities({ req }).collections

  const configured = (widgetData?.counters ?? []).filter(
    (counter): counter is { relatedCollection: string } & ConfiguredCounter =>
      !!counter.relatedCollection &&
      visible.includes(counter.relatedCollection) &&
      !!permissions?.collections?.[counter.relatedCollection]?.read,
  )

  const counters: Counter[] = await Promise.all(
    configured.map(async (counter, index): Promise<Counter> => {
      const {
        dateField,
        days,
        direction,
        label: customLabel,
        link,
        locale,
        relatedCollection,
      } = counter
      const collection = payload.collections[relatedCollection].config
      const label = customLabel || getTranslation(collection.labels.plural, i18n)
      const key = `${relatedCollection}-${index}`

      try {
        if (
          dateField &&
          !getCollectionFieldPaths(collection.fields).filterableFieldPaths.has(dateField)
        ) {
          throw new Error(`Unknown date field "${dateField}"`)
        }

        const where = buildCounterQuery({
          dateField,
          days,
          direction,
          timeZone: payload.config.admin.timezones?.defaultTimezone || 'UTC',
          where: counter.where,
        })
        const { totalDocs } = await payload.count({
          collection: relatedCollection,
          // Without a language of its own, the counter uses the one the list view would open in.
          locale: (locale || req.locale) as TypedLocale,
          overrideAccess: false,
          user,
          where,
        })

        return {
          href:
            link === false
              ? undefined
              : listURL({ adminRoute, collection: relatedCollection, locale, where }),
          key,
          label,
          value: totalDocs,
        }
      } catch (err) {
        payload.logger.error({ err, msg: `StatsWidget: could not count "${relatedCollection}"` })

        return { key, label, value: null }
      }
    }),
  )

  const numberFormat = new Intl.NumberFormat(i18n.language)

  return (
    <WidgetCard className="stats-widget" title={i18n.t('dashboard:widgetStats')}>
      {counters.length === 0 ? (
        <WidgetEmpty text={i18n.t('dashboard:widgetNoCounters')} />
      ) : (
        <ul className="stats-widget__tiles">
          {counters.map(({ href, key, label, value }) => {
            const body = (
              <>
                <span
                  className="stats-widget__value"
                  title={value === null ? i18n.t('dashboard:widgetQueryError') : undefined}
                >
                  {value === null ? (
                    <React.Fragment>
                      –<span className="sr-only"> {i18n.t('dashboard:widgetQueryError')}</span>
                    </React.Fragment>
                  ) : (
                    numberFormat.format(value)
                  )}
                </span>
                <span className="stats-widget__label">{label}</span>
              </>
            )

            return (
              <li key={key}>
                {href ? (
                  <a className="stats-widget__tile stats-widget__tile--link" href={href}>
                    {body}
                  </a>
                ) : (
                  <span className="stats-widget__tile">{body}</span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </WidgetCard>
  )
}
