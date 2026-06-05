const BASE = '/api'

async function get(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`)
  return res.json()
}

export const api = {
  floors: () => get('/floors/'),
  floor: (id) => get(`/floors/${id}/`),
  showcase: (id) => get(`/showcases/${id}/`),
  exhibit: (id) => get(`/exhibits/${id}/`),
  info: (slug) => get(`/info/${slug}/`),
  settings: () => get('/settings/'),
}

export function L(obj, field, lang) {
  return obj[`${field}_${lang}`] || obj[`${field}_ru`] || obj[`${field}_kz`] || ''
}
