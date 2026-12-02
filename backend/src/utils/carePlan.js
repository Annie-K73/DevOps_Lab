export const DEFAULT_WATER_EVERY_DAYS = 3

export function addDays (date, days) {
  return new Date(new Date(date).getTime() + days * 24 * 60 * 60 * 1000)
}

export function buildCarePlan (plant, species, now = new Date()) {
  return [{
    plantId: plant.id,
    type: 'water',
    dueAt: now,
    recurrenceDays: species?.waterEveryDays || DEFAULT_WATER_EVERY_DAYS
  }]
}

export function nextTask (task, now = new Date()) {
  if (!task.recurrenceDays) return null
  return {
    plantId: task.plantId,
    type: task.type,
    dueAt: addDays(now, task.recurrenceDays),
    recurrenceDays: task.recurrenceDays
  }
}
