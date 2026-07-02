const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('travelogue_token')
  const headers = new Headers(options.headers)

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.detail ?? 'Something went wrong')
  }

  return data
}

export function saveSession(data) {
  localStorage.setItem('travelogue_token', data.access_token)
  localStorage.setItem('travelogue_user', JSON.stringify(data.user))
}

export function clearSession() {
  localStorage.removeItem('travelogue_token')
  localStorage.removeItem('travelogue_user')
}

export function getSavedUser() {
  const saved = localStorage.getItem('travelogue_user')
  return saved ? JSON.parse(saved) : null
}
