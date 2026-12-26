export type ChipTone = 'danger' | 'neutral' | 'success' | 'warning'

export type WidgetChip = {
  label: string
  tone?: ChipTone
}

/** The class of one chip. Neutral chips carry no modifier. */
export function chipClassName(tone?: ChipTone): string {
  return tone && tone !== 'neutral' ? `widget-chip widget-chip--${tone}` : 'widget-chip'
}
