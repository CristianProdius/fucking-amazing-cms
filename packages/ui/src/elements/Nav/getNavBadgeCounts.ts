import type { PayloadRequest, SanitizedCollectionConfig, Where } from 'payload'

/**
 * Counts the documents a collection wants to show beside its nav link, for example new contact
 * messages. A collection opts in with `custom.navBadge.where`:
 *
 * `custom: { navBadge: { where: { status: { equals: 'new' } } } }`
 *
 * Access control applies, so users only see a number for documents they can read.
 */
export async function getNavBadgeCounts({
  collections,
  req,
}: {
  collections: SanitizedCollectionConfig[]
  req: PayloadRequest | undefined
}): Promise<Record<string, number>> {
  if (!req?.user) {
    return {}
  }

  const counts = await Promise.all(
    collections.map(async ({ slug, custom }) => {
      const where: undefined | Where = custom?.navBadge?.where

      if (!where) {
        return null
      }

      try {
        const { totalDocs } = await req.payload.count({
          collection: slug,
          overrideAccess: false,
          user: req.user,
          where,
        })

        return [slug, totalDocs] as const
      } catch (err) {
        // The nav must still render when one count fails or the user may not read the collection.
        req.payload.logger.error({ err, msg: `Could not count the nav badge of "${slug}"` })

        return null
      }
    }),
  )

  return Object.fromEntries(counts.filter((entry) => entry !== null))
}
