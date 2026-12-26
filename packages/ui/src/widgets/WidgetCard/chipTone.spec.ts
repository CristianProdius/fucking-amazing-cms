import { describe, expect, it } from 'vitest'

import { chipClassName } from './chipTone.js'

describe('chipClassName', () => {
  it('uses the neutral chip when no tone is given', () => {
    expect(chipClassName()).toBe('widget-chip')
  })

  it.each(['success', 'warning', 'danger'] as const)('adds a modifier for %s', (tone) => {
    expect(chipClassName(tone)).toBe(`widget-chip widget-chip--${tone}`)
  })

  it('treats neutral like no tone', () => {
    expect(chipClassName('neutral')).toBe('widget-chip')
  })
})
