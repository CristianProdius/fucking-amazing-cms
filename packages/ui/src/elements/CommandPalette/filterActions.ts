import type { FuzzyMatchResult } from '../../utilities/fuzzyMatch.js'
import type { CommandPaletteAction, CommandPaletteGroup } from './types.js'

import { fuzzyMatch } from '../../utilities/fuzzyMatch.js'

/**
 * Fuzzy-filters each group's actions against the query, ranks survivors by score
 * (descending), and removes groups left with no matches. Groups are ordered by their
 * best match, so the first row is the best match overall; ties keep the given order.
 * An empty query returns the groups unchanged.
 */
export function filterActions(groups: CommandPaletteGroup[], query: string): CommandPaletteGroup[] {
  if (!query) {
    return groups
  }

  const matchedGroups: { bestScore: number; group: CommandPaletteGroup }[] = []

  for (const group of groups) {
    const scoredActions = group.actions
      .map((action) => ({ action, match: fuzzyMatch(query, action.label) }))
      .filter(
        (scored): scored is { action: CommandPaletteAction; match: FuzzyMatchResult } =>
          scored.match !== null,
      )
      .sort((a, b) => b.match.score - a.match.score)

    if (scoredActions.length > 0) {
      matchedGroups.push({
        bestScore: scoredActions[0].match.score,
        group: {
          ...group,
          actions: scoredActions.map(({ action, match }) => ({
            ...action,
            matchIndices: match.indices,
          })),
        },
      })
    }
  }

  return matchedGroups.sort((a, b) => b.bestScore - a.bestScore).map(({ group }) => group)
}
