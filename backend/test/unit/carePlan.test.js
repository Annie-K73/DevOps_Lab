import { describe, it, expect } from 'vitest'
import { addDays, buildCarePlan, nextTask, DEFAULT_WATER_EVERY_DAYS } from '../../src/utils/carePlan.js'

const now = new Date('2026-12-02T10:00:00Z')

describe('addDays', () => {
  it('adds whole days', () => {
    expect(addDays(now, 2).toISOString()).toBe('2026-12-04T10:00:00.000Z')
  })

  it('adds a fraction of a day', () => {
    expect(addDays(now, 0.25).toISOString()).toBe('2026-12-02T16:00:00.000Z')
  })
})

describe('buildCarePlan', () => {
  it('creates a watering task due now, repeated every waterEveryDays', () => {
    const plan = buildCarePlan({ id: 1 }, { waterEveryDays: 2 }, now)
    expect(plan).toEqual([{ plantId: 1, type: 'water', dueAt: now, recurrenceDays: 2 }])
  })

  it('uses the default frequency when the plant has no species', () => {
    const plan = buildCarePlan({ id: 1 }, null, now)
    expect(plan[0].recurrenceDays).toBe(DEFAULT_WATER_EVERY_DAYS)
  })

  it('uses the default frequency when the species has no watering info', () => {
    const plan = buildCarePlan({ id: 1 }, { commonName: 'Tomato' }, now)
    expect(plan[0].recurrenceDays).toBe(DEFAULT_WATER_EVERY_DAYS)
  })
})

describe('nextTask', () => {
  it('plans the same task recurrenceDays later', () => {
    const next = nextTask({ plantId: 1, type: 'water', recurrenceDays: 3 }, now)
    expect(next).toEqual({ plantId: 1, type: 'water', dueAt: addDays(now, 3), recurrenceDays: 3 })
  })

  it('returns null for a task that does not repeat', () => {
    expect(nextTask({ plantId: 1, type: 'feed', recurrenceDays: null }, now)).toBeNull()
  })
})
