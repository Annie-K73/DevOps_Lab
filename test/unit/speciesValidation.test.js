
import { describe, it, expect } from 'vitest'

import { isValidSpecies } from '../../src/utils/speciesValidation.js'

describe('isValidSpecies', () => {
  it('returns true for a valid species', () => {
    const species = {
      plantId: 'SP001',
      botanicalName: 'Lavandula angustifolia',
      commonName: 'Lavender'
    }

    expect(isValidSpecies(species)).toBe(true)
  })

  it('returns false if plantId is missing', () => {
    const species = {
      botanicalName: 'Lavandula angustifolia',
      commonName: 'Lavender'
    }

    expect(isValidSpecies(species)).toBe(false)
  })

  it('returns false if commonName is not a string', () => {
    const species = {
      plantId: 'SP001',
      botanicalName: 'Lavandula angustifolia',
      commonName: 42
    }

    expect(isValidSpecies(species)).toBe(false)
  })
})
