// symptoms est optionnel, mais si présent ce doit être un tableau de strings
// (sinon Mongoose transformerait 'dryness' en ['dryness'] sans erreur)
export function isValidSymptoms (symptoms) {
  return symptoms === undefined ||
    (Array.isArray(symptoms) && symptoms.every(s => typeof s === 'string'))
}
