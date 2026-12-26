import { describe, expect, it } from 'vitest'

import { parseWhereParam } from './parseWhereParam.js'

describe('parseWhereParam', () => {
  it('reads a filter written as JSON', () => {
    expect(parseWhereParam('{"status":{"equals":"new"}}')).toEqual({ status: { equals: 'new' } })
  })

  it('leaves a parsed filter alone', () => {
    const where = { status: { equals: 'new' } }
    expect(parseWhereParam(where)).toBe(where)
    expect(parseWhereParam(undefined)).toBeUndefined()
  })

  it('ignores text that is not a filter', () => {
    expect(parseWhereParam('{"status"')).toBeUndefined()
    expect(parseWhereParam('')).toBeUndefined()
    expect(parseWhereParam('[1]')).toBeUndefined()
    expect(parseWhereParam('null')).toBeUndefined()
  })
})
