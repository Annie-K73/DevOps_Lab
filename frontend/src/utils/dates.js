// A moment (task, care log), shown as a local day
export function formatDate (date) {
  return new Date(date).toLocaleDateString('fr-FR')
}

// A calendar day (planting date), stored at midnight UTC
export function formatDay (date) {
  return new Date(date).toLocaleDateString('fr-FR', { timeZone: 'UTC' })
}
