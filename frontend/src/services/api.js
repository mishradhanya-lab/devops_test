const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

async function get(path) {
  const r = await fetch(`${BASE}${path}`)
  if (!r.ok) throw new Error(`GET ${path} failed`)
  return r.json()
}

async function post(path, body) {
  const r = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  const data = await r.json()
  if (!r.ok) throw new Error(data.error || `POST ${path} failed`)
  return data
}

export const api = {
  getModels:    () => get('/models'),
  getColors:    () => get('/colors'),
  getLights:    () => get('/lights'),
  getMirrors:   () => get('/mirrors'),
  getTyres:     () => get('/tyres'),
  getFeatures:  () => get('/features'),
  getLocations: () => get('/locations'),
  getQuote:     (body) => post('/quote', body),
  createOrder:  (body) => post('/orders', body),
}