
export function isValidSpecies(data) {
  if (!data || typeof data !== 'object') {
    return false
  }

  if (
    typeof data.plantId !== 'string' ||
    !data.plantId.trim()
  ) {
    return false
  }

  if (
    typeof data.botanicalName !== 'string' ||
    !data.botanicalName.trim()
  ) {
    return false
  }

  if (
    typeof data.commonName !== 'string' ||
    !data.commonName.trim()
  ) {
    return false
  }

  return true
}
