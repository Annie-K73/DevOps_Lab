// A calendar day (planting date), stored at midnight UTC
export function formatDay (date) {
  return new Date(date).toLocaleDateString('fr-FR', { timeZone: 'UTC' })
}
