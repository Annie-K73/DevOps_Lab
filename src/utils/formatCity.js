export function formatCity (city) {
  if (typeof city !== 'string') return city
  const cleaned = city.trim().replace(/\s+/g, ' ')
  if (!cleaned) return null
  return cleaned
    .toLowerCase()
    .replace(/(^|[\s-])(\p{L})/gu, (_match, separator, letter) => separator + letter.toUpperCase())
}
