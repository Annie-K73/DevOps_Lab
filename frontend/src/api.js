// Small helper around fetch: stores the JWT and sends it on every request.
const TOKEN_KEY = 'token'
const USER_KEY = 'user'

export function getToken () {
  return localStorage.getItem(TOKEN_KEY)
}

export function getUser () {
  const user = localStorage.getItem(USER_KEY)
  return user ? JSON.parse(user) : null
}

export function saveSession ({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function logout () {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

// Usage: api('/api/gardens') or api('/api/gardens', { method: 'POST', body: { name, type } })
export async function api (path, { method = 'GET', body } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'

  const res = await fetch(path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  })

  // Expired or invalid token: forget it so the user logs in again
  if (res.status === 401 && token) logout()

  const data = res.status === 204 ? null : await res.json()
  if (!res.ok) throw new Error(data?.error || `Error ${res.status}`)
  return data
}
