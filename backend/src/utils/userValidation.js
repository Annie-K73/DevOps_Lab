export function isValidUser (data) {
  if (!data) return false
  if (typeof data.name !== 'string' || !data.name.trim()) return false
  if (typeof data.email !== 'string' || !/^\S+@\S+\.\S+$/.test(data.email.trim())) return false
  if (typeof data.password !== 'string' || data.password.length < 8) return false
  return true
}
