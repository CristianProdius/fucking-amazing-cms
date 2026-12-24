import { describe, expect, it } from 'vitest'

import type { Job, Payload } from '../../../index.js'
import type { PayloadRequest } from '../../../types/index.js'

import { createPayloadRequest } from '../../../utilities/createPayloadRequest.js'
import { runJobs } from './index.js'

type Observed = Pick<PayloadRequest, 'context' | 'fallbackLocale' | 'locale' | 'query' | 'user'> & {
  hasOwnDataLoader: boolean
}

const inputs = {
  ro: { depth: 1, locale: 'ro', user: { id: 1, collection: 'users' } },
  ru: { depth: 2, locale: 'ru', user: { id: 2, collection: 'users' } },
}

const setup = async () => {
  const observed: Record<string, Observed> = {}
  let started = 0
  let release: () => void
  const allStarted = new Promise<void>((resolve) => {
    release = resolve
  })

  const jobs = Object.values(inputs).map((input, index) => ({
    id: index + 1,
    input,
    processingToken: 'token',
    taskSlug: 'observe',
    taskStatus: {},
    totalTried: 0,
  })) as unknown as Job[]

  // Only the parts of Payload the runner touches.
  const payload = {
    collections: {},
    config: {
      admin: { user: 'users' },
      i18n: { fallbackLanguage: 'en', supportedLanguages: {} },
      jobs: {
        processingLease: { duration: 60_000, safetyBuffer: 1_000 },
        tasks: [
          {
            slug: 'observe',
            handler: async ({
              input,
              req,
            }: {
              input: (typeof inputs)['ro']
              req: PayloadRequest
            }) => {
              // What every Local API call does with the request it is given.
              await createPayloadRequest({
                context: { [input.locale]: true },
                depth: input.depth,
                fallbackLocale: false,
                locale: input.locale,
                payload: req.payload,
                req,
                user: input.user as PayloadRequest['user'],
              })
              started++
              if (started === jobs.length) {
                release()
              }
              await allStarted

              observed[input.locale] = {
                context: req.context,
                fallbackLocale: req.fallbackLocale,
                hasOwnDataLoader: req.payloadDataLoader !== baseReq.payloadDataLoader,
                locale: req.locale,
                query: req.query,
                user: req.user,
              }

              return { output: {} }
            },
          },
        ],
      },
      localization: { defaultLocale: 'en', localeCodes: ['en', 'ro', 'ru'], locales: [] },
    },
    db: {
      name: 'mongoose',
      updateJobs: ({ data, where }: { data: Partial<Job>; where: { and: unknown[] } }) => {
        const byID = where.and.find(
          (condition): condition is { id: { equals: number } } =>
            typeof condition === 'object' && condition !== null && 'id' in condition,
        )
        return byID
          ? jobs.filter(({ id }) => id === byID.id.equals).map((job) => ({ ...job, ...data }))
          : jobs.map((job) => ({ ...job }))
      },
    },
    logger: { error: () => {}, info: () => {} },
  } as unknown as Payload

  const baseReq = await createPayloadRequest({
    context: { shared: true },
    payload,
    req: { i18n: { t: (key: string) => key } as unknown as PayloadRequest['i18n'] },
  })

  return { baseReq, observed }
}

describe('runJobs', () => {
  it('should give parallel jobs their own request state', async () => {
    const { baseReq, observed } = await setup()

    await runJobs({ overrideAccess: true, req: baseReq, silent: true })

    for (const { depth, locale, user } of Object.values(inputs)) {
      expect(observed[locale]).toEqual({
        context: { [locale]: true, shared: true },
        fallbackLocale: false,
        hasOwnDataLoader: true,
        locale,
        query: { depth },
        user,
      })
    }
    expect(baseReq).toMatchObject({
      context: { shared: true },
      locale: 'en',
      query: {},
      user: null,
    })
  })
})
