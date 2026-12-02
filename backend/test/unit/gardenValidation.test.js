import { describe, it, expect } from 'vitest'
import { isValidGarden } from '../../src/utils/gardenValidation.js'

describe('isValidGarden', () => {
  it('returns true for a valid garden', () => {
    const garden = { name: 'Backyard', type: 'outdoor', city: 'Paris' }
    expect(isValidGarden(garden)).toBe(true)
  })

  it('returns true when city is not given', () => {
    const garden = { name: 'Living room', type: 'indoor' }
    expect(isValidGarden(garden)).toBe(true)
  })

  it('returns true when city is null', () => {
    const garden = { name: 'Living room', type: 'indoor', city: null }
    expect(isValidGarden(garden)).toBe(true)
  })

  it('returns false if name is missing', () => {
    const garden = { type: 'outdoor' }
    expect(isValidGarden(garden)).toBe(false)
  })

  it('returns false if name is empty', () => {
    const garden = { name: '   ', type: 'outdoor' }
    expect(isValidGarden(garden)).toBe(false)
  })

  it('returns false if name is not a string', () => {
    const garden = { name: 42, type: 'outdoor' }
    expect(isValidGarden(garden)).toBe(false)
  })

  it('returns false if type is missing', () => {
    const garden = { name: 'Backyard' }
    expect(isValidGarden(garden)).toBe(false)
  })

  it('returns false if type is not indoor or outdoor', () => {
    const garden = { name: 'Backyard', type: 'garage' }
    expect(isValidGarden(garden)).toBe(false)
  })

  it('returns false if city is not a string', () => {
    const garden = { name: 'Backyard', type: 'outdoor', city: 75000 }
    expect(isValidGarden(garden)).toBe(false)
  })

  it('returns false if there is no data', () => {
    expect(isValidGarden(undefined)).toBe(false)
    expect(isValidGarden(null)).toBe(false)
  })
})
