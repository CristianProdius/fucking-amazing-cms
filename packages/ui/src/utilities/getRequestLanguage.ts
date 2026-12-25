import type { CookieStore } from 'payload'

type GetRequestLanguageArgs = {
  cookies: CookieStore | Map<string, string>
  defaultLanguage?: string
  headers: Request['headers']
  /** Pass `config.i18n.useBrowserLanguage`. When `false`, the `Accept-Language` header is ignored. */
  useBrowserLanguage?: boolean
}

export const getRequestLanguage = ({
  cookies,
  defaultLanguage = 'en',
  headers,
  useBrowserLanguage = true,
}: GetRequestLanguageArgs): string => {
  const acceptLanguage = useBrowserLanguage ? headers.get('Accept-Language') : undefined
  const cookieLanguage = cookies.get('lng')

  return (
    acceptLanguage ||
    (typeof cookieLanguage === 'string' ? cookieLanguage : cookieLanguage?.value) ||
    defaultLanguage
  )
}
