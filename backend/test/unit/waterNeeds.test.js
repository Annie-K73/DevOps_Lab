import { describe, it, expect } from 'vitest'
import { waterEveryDays } from '../../src/utils/waterNeeds.js'

describe('waterEveryDays', () => {
  it('waters a thirsty plant more often than a dry one', () => {
    expect(waterEveryDays('2000 to 2500mm')).toBe(2)
    expect(waterEveryDays('300 to 600mm')).toBe(7)
  })

  it('returns undefined when the need is unknown', () => {
    expect(waterEveryDays('')).toBeUndefined()
    expect(waterEveryDays(undefined)).toBeUndefined()
  })
})
