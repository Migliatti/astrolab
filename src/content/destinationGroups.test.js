import { describe, expect, it } from 'vitest'

import { DESTINATION_GROUPS } from './destinationGroups.js'
import { destinations } from './destinations.js'

describe('destination groups', () => {
  it('lists every destination of the catalogue exactly once', () => {
    const listed = DESTINATION_GROUPS.flatMap(({ ids }) => ids)

    expect([...listed].sort()).toEqual(destinations.map(({ id }) => id).sort())
  })
})
