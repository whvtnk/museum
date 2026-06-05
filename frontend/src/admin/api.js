const BASE = '/api'

function getToken() {
  return localStorage.getItem('museum_admin_token')
}

function authHeaders() {
  const t = getToken()
  return t ? { 'Authorization': `Token ${t}` } : {}
}

async function request(method, path, body, isForm = false) {
  const opts = {
    method,
    headers: { ...authHeaders() },
  }
  if (body) {
    if (isForm) {
      opts.body = body // FormData, no Content-Type
    } else {
      opts.headers['Content-Type'] = 'application/json'
      opts.body = JSON.stringify(body)
    }
  }
  const res = await fetch(`${BASE}${path}`, opts)
  if (res.status === 401) {
    localStorage.removeItem('museum_admin_token')
    window.location.href = '/admin-panel'
    throw new Error('Unauthorized')
  }
  if (res.status === 204) return null
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(JSON.stringify(err))
  }
  return res.json()
}

export const adminApi = {
  // Auth
  login: (username, password) =>
    fetch(`${BASE}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    }).then(r => r.json()),
  logout: () => request('POST', '/auth/logout/'),
  me: () => request('GET', '/auth/me/'),

  // Dashboard
  dashboard: () => request('GET', '/manage/dashboard/'),

  // Floors
  floors: () => request('GET', '/manage/floors/'),
  floor: (id) => request('GET', `/manage/floors/${id}/`),
  createFloor: (data) => request('POST', '/manage/floors/', data),
  updateFloor: (id, data) => request('PATCH', `/manage/floors/${id}/`, data),
  deleteFloor: (id) => request('DELETE', `/manage/floors/${id}/`),

  // Expositions
  expositions: (floorId) => request('GET', `/manage/expositions/?floor=${floorId}`),
  createExposition: (data) => request('POST', '/manage/expositions/', data),
  updateExposition: (id, data) => request('PATCH', `/manage/expositions/${id}/`, data),
  deleteExposition: (id) => request('DELETE', `/manage/expositions/${id}/`),

  // Showcases
  showcases: (expoId) => request('GET', `/manage/showcases/?exposition=${expoId}`),
  createShowcase: (data) => request('POST', '/manage/showcases/', data),
  updateShowcase: (id, data) => request('PATCH', `/manage/showcases/${id}/`, data),
  deleteShowcase: (id) => request('DELETE', `/manage/showcases/${id}/`),

  // Exhibits
  exhibits: (showcaseId) => request('GET', `/manage/exhibits/?showcase=${showcaseId}`),
  createExhibit: (formData) => request('POST', '/manage/exhibits/', formData, true),
  updateExhibit: (id, formData) => request('PATCH', `/manage/exhibits/${id}/`, formData, true),
  deleteExhibit: (id) => request('DELETE', `/manage/exhibits/${id}/`),

  // Info pages
  infoPages: () => request('GET', '/manage/info-pages/'),
  updateInfoPage: (id, data) => request('PATCH', `/manage/info-pages/${id}/`, data),

  // Settings
  settings: () => request('GET', '/manage/settings/'),
  updateSettings: (formData) => request('PATCH', '/manage/settings/', formData, true),
}

export function isLoggedIn() { return !!getToken() }
export function saveToken(t) { localStorage.setItem('museum_admin_token', t) }
export function clearToken() { localStorage.removeItem('museum_admin_token') }
