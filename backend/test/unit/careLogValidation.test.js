import { describe, it, expect } from 'vitest'
import { isValidSymptoms } from '../../src/utils/careLogValidation.js'

describe('isValidSymptoms', () => {
  it('returns true when symptoms is not given', () => {
    expect(isValidSymptoms(undefined)).toBe(true)
  })

  it('returns true for an empty array', () => {
    expect(isValidSymptoms([])).toBe(true)
  })

  it('returns true for an array of strings', () => {
    expect(isValidSymptoms(['dryness', 'holes'])).toBe(true)
  })

  it('returns false for a single string', () => {
    expect(isValidSymptoms('dryness')).toBe(false)
  })

  it('returns false if one symptom is not a string', () => {
    expect(isValidSymptoms(['dryness', 42])).toBe(false)
  })

  it('returns false for null', () => {
    expect(isValidSymptoms(null)).toBe(false)
  })
})
