// Le CSV donne le besoin en eau en pluviométrie annuelle.
// On en déduit une fréquence d'arrosage approximative (en jours).
const WATER_EVERY_DAYS = {
  'aquatic environment': 1,
  '2500mm or more': 1,
  '2000 to 2500mm': 2,
  '1400 to 2000mm': 3,
  '900 to 1400mm': 4,
  '600 to 900mm': 5,
  '300 to 600mm': 7,
  '100 to 300mm': 14
}

export function waterEveryDays (waterNeeds) {
  return WATER_EVERY_DAYS[waterNeeds]
}
