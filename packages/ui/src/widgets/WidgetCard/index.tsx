import React from 'react'

import type { ChipTone, WidgetChip } from './chipTone.js'

import '../../elements/Card/index.css'
import './index.css'
import { chipClassName } from './chipTone.js'

export type { ChipTone, WidgetChip }

export type WidgetListItem = {
  /** Chips before the main text, for a language or a state. */
  chips?: WidgetChip[]
  href: string
  /** A small icon before the chips. */
  icon?: React.ReactNode
  key: string
  main: React.ReactNode
  meta?: React.ReactNode
}

export type WidgetCardAction = {
  href: string
  label: string
}

/**
 * The frame of a dashboard widget. Public: projects build their own widgets on it.
 */
export function WidgetCard({
  action,
  children,
  className,
  count,
  countLabel,
  eyebrow,
  scroll = false,
  title,
}: {
  /** A link in the header, right-aligned, such as "See all". */
  action?: WidgetCardAction
  children: React.ReactNode
  className?: string
  /** A badge next to the title. Hidden when 0 or undefined. */
  count?: number
  /** The badge text, such as the count formatted for the reader's language. Defaults to `count`. */
  countLabel?: string
  /** A small line above the title, such as "Needs attention". */
  eyebrow?: React.ReactNode
  /** `true` keeps a five-row viewport with a scrollbar; `false` lets the card grow. */
  scroll?: boolean
  title: React.ReactNode
}) {
  return (
    <div
      className={['card', 'widget-card', scroll && 'widget-card--scroll', className]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="widget-card__header">
        <div className="widget-card__heading">
          {eyebrow ? <p className="widget-card__eyebrow">{eyebrow}</p> : null}
          <h3 className="widget-card__title">
            {title}
            {count ? <span className="widget-card__count">{countLabel ?? count}</span> : null}
          </h3>
        </div>
        {action ? (
          <a className="widget-card__action" href={action.href}>
            {action.label}
          </a>
        ) : null}
      </div>
      {children}
    </div>
  )
}

export function WidgetChips({ chips }: { chips: WidgetChip[] }) {
  if (chips.length === 0) {
    return null
  }
  return (
    <span className="widget-chips">
      {chips.map((chip, index) => (
        <span className={chipClassName(chip.tone)} key={`${index}-${chip.label}`}>
          {chip.label}
        </span>
      ))}
    </span>
  )
}

export function WidgetList({
  emptyIcon,
  emptyMessage,
  items,
}: {
  emptyIcon?: React.ReactNode
  emptyMessage: string
  items: WidgetListItem[]
}) {
  if (items.length === 0) {
    return <WidgetEmpty icon={emptyIcon} text={emptyMessage} />
  }

  return (
    <ul className="widget-card__rows">
      {items.map((item) => (
        <li className="widget-card__row" key={item.key}>
          <a className="widget-card__row-link" href={item.href}>
            <span className="widget-card__row-main">
              {item.icon ? <span className="widget-card__row-icon">{item.icon}</span> : null}
              {item.chips ? <WidgetChips chips={item.chips} /> : null}
              {item.main}
            </span>
            {item.meta != null ? <span className="widget-card__row-meta">{item.meta}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** A titled group inside a card. */
export function WidgetSection({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <section className="widget-card__section">
      <h4 className="widget-card__section-title">{title}</h4>
      {children}
    </section>
  )
}

export type WidgetLink = {
  chip?: WidgetChip
  href: string
  /** Needed when two links share one address. Defaults to `href`. */
  key?: string
  label: string
}

/** A wrapped row of pill links. */
export function WidgetLinks({ links }: { links: WidgetLink[] }) {
  if (links.length === 0) {
    return null
  }
  return (
    <ul className="widget-links">
      {links.map((link) => (
        <li key={link.key ?? link.href}>
          <a className="widget-links__link" href={link.href}>
            {link.chip ? (
              <span className={chipClassName(link.chip.tone)}>{link.chip.label}</span>
            ) : null}
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function WidgetEmpty({ icon, text }: { icon?: React.ReactNode; text: string }) {
  return (
    <p className="widget-card__empty">
      {icon ? <span className="widget-card__empty-icon">{icon}</span> : null}
      {text}
    </p>
  )
}

export function WidgetError({ text }: { text: string }) {
  return (
    <p className="widget-card__empty widget-card__empty--error" role="alert">
      {text}
    </p>
  )
}
