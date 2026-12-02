import { describe, it, expect } from 'vitest'
import { formatCity } from '../../src/utils/formatCity.js'

describe('formatCity', () => {
  it('capitalizes a lowercase city', () => {
    expect(formatCity('paris')).toBe('Paris')
  })

  it('lowercases the rest of an uppercase city', () => {
    expect(formatCity('LYON')).toBe('Lyon')
  })

  it('removes extra spaces', () => {
    expect(formatCity('  new    york  ')).toBe('New York')
  })

  it('capitalizes each part of a hyphenated city', () => {
    expect(formatCity('saint-étienne')).toBe('Saint-Étienne')
  })

  it('returns null for an empty string', () => {
    expect(formatCity('   ')).toBeNull()
  })

  it('leaves null and undefined unchanged', () => {
    expect(formatCity(null)).toBeNull()
    expect(formatCity(undefined)).toBeUndefined()
  })
})
