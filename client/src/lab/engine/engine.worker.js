// Motor de FC Lab en un Web Worker: lee barras reales de Yahoo Finance (vía el backend del Club)
// y corre las estrategias fuera del hilo principal, así la página sigue fluida.
// Mensajes entrantes:  { type: 'start', api } · { type: 'bars', id, sym } · { type: 'stop' }
// Mensajes salientes:  { event: 'snapshot' | 'tick' | 'bar' | 'signal' | 'trade' | 'bars' | 'status', data, id? }
import { Engine, POLL_MS } from './engine'

let engine = null
let api = ''
let timer = null
let lastSeen = 0

async function getFeed(since) {
  const ctrl = new AbortController()
  const to = setTimeout(() => ctrl.abort(), 15000)
  try {
    const r = await fetch(`${api}/api/lab/feed${since ? `?since=${since}` : ''}`, { signal: ctrl.signal })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return await r.json()
  } finally {
    clearTimeout(to)
  }
}

async function boot() {
  try {
    const feed = await getFeed(0)
    if (!feed?.symbols || !Object.keys(feed.symbols).length) throw new Error('sin datos')
    engine = Engine.fromFeed(feed)
    lastSeen = feed.updatedAt || 0
    self.postMessage({ event: 'snapshot', data: engine.snapshot() })
    engine.subscribe((event, data) => self.postMessage({ event, data }))
    timer = setInterval(poll, POLL_MS)
  } catch (err) {
    self.postMessage({ event: 'status', data: { status: 'error', message: String(err?.message || err) } })
    timer = setTimeout(boot, 20000) // reintenta
  }
}

async function poll() {
  if (!engine) return
  try {
    // Pide solo las barras de las últimas ~2 horas: el motor ignora las que ya procesó.
    const feed = await getFeed(Math.floor(Date.now() / 1000) - 2 * 3600)
    if (feed.updatedAt && feed.updatedAt === lastSeen) return
    lastSeen = feed.updatedAt || Date.now()
    engine.ingest(feed)
    self.postMessage({ event: 'status', data: { status: 'live', feedAt: engine.feedAt } })
  } catch {
    self.postMessage({ event: 'status', data: { status: 'stale' } })
  }
}

self.onmessage = (e) => {
  const m = e.data || {}
  if (m.type === 'start') {
    if (engine || timer) return
    api = m.api || ''
    boot()
  } else if (m.type === 'bars') {
    self.postMessage({ event: 'bars', id: m.id, data: engine ? engine.bars(m.sym) : null })
  } else if (m.type === 'stop') {
    clearInterval(timer)
    clearTimeout(timer)
    engine = null
    self.close()
  }
}
