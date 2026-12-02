export const GARDEN_TYPES = ['indoor', 'outdoor']

export function isValidGarden (data) {
  if (!data) return false
  if (typeof data.name !== 'string' || !data.name.trim()) return false
  if (!GARDEN_TYPES.includes(data.type)) return false
  if (data.city !== undefined && data.city !== null && typeof data.city !== 'string') return false
  return true
}
