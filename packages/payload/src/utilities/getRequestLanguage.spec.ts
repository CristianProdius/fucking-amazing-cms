import { describe, expect, it } from 'vitest'

import type { SanitizedConfig } from '../config/types.js'

import { getRequestLanguage } from './getRequestLanguage.js'

const getLanguage = ({
  acceptLanguage,
  cookie,
  useBrowserLanguage,
}: {
  acceptLanguage?: string
  cookie?: string
  useBrowserLanguage: boolean
}) =>
  getRequestLanguage({
    config: {
      cookiePrefix: 'payload',
      i18n: {
        fallbackLanguage: 'ro',
        supportedLanguages: { en: {}, ro: {} },
        translations: {},
        useBrowserLanguage,
      },
    } as unknown as SanitizedConfig,
    cookies: new Map(cookie ? [['payload-lng', cookie]] : []),
    headers: new Headers(acceptLanguage ? { 'Accept-Language': acceptLanguage } : {}),
  })

describe('getRequestLanguage', () => {
  describe('when useBrowserLanguage is true', () => {
    it('should use a supported language from the header', () => {
      expect(getLanguage({ acceptLanguage: 'en-US,en;q=0.9', useBrowserLanguage: true })).toBe('en')
    })

    it('should prefer a valid cookie over the header', () => {
      expect(getLanguage({ acceptLanguage: 'en', cookie: 'ro', useBrowserLanguage: true })).toBe(
        'ro',
      )
    })

    it('should use the header when the cookie is not a supported language', () => {
      expect(getLanguage({ acceptLanguage: 'en', cookie: 'xx', useBrowserLanguage: true })).toBe(
        'en',
      )
    })

    it('should use the fallback when the header language is not supported', () => {
      expect(getLanguage({ acceptLanguage: 'de', useBrowserLanguage: true })).toBe('ro')
    })
  })

  describe('when useBrowserLanguage is false', () => {
    it('should ignore the header and use the fallback', () => {
      expect(getLanguage({ acceptLanguage: 'en', useBrowserLanguage: false })).toBe('ro')
    })

    it('should still use a valid cookie', () => {
      expect(getLanguage({ acceptLanguage: 'ro', cookie: 'en', useBrowserLanguage: false })).toBe(
        'en',
      )
    })

    it('should use the fallback when the cookie is not a supported language', () => {
      expect(getLanguage({ acceptLanguage: 'en', cookie: 'xx', useBrowserLanguage: false })).toBe(
        'ro',
      )
    })
  })
})
