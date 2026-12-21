import { useState, useEffect, useCallback, useMemo } from 'react'
import { ACTIVITY_EVENTS, FALLBACK_QUOTES, SYMBOL_GROUP } from '../content'

const API = import.meta.env.VITE_API_URL || 'https://financeclubwebsite-production.up.railway.app'

export function useMarket() {
  const [data, setData]       = useState({ quotes: [], updatedAt: null })
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const fetch_ = useCallback(async () => {
    try {
      const res  = await fetch(`${API}/api/market`)
      if (!res.ok) throw new Error('failed')
      const json = await res.json()
      setData(json); setError(null)
    } catch(e) { setError(e.message) }
    finally    { setLoading(false) }
  }, [])

  useEffect(() => { fetch_(); const id = setInterval(fetch_, 60_000); return () => clearInterval(id) }, [fetch_])
  const live = (data.quotes?.length || 0) >= 4
  const quotes = useMemo(
    () => (live ? data.quotes : FALLBACK_QUOTES).map(q => ({ ...q, group: SYMBOL_GROUP[q.sym] })),
    [live, data.quotes]
  )
  return { quotes, updatedAt: data.updatedAt, live, loading, error, refresh: fetch_ }
}

function useSimple(path) {
  const [items, setItems]     = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    fetch(`${API}${path}`).then(r => r.json()).then(d => { setItems(d); setLoading(false) }).catch(() => setLoading(false))
  }, [path])
  return { items, loading }
}

export function useMembers()  { const { items, loading } = useSimple('/api/members');  return { members: items, loading } }
// Eventos que el club ya no quiere mostrar, aunque sigan en la API de producción
const HIDDEN_EVENTS = ['Vinculación con estudiantes de primer y segundo año']
export function useEvents()   { const { items, loading } = useSimple('/api/events');   return { events: [...(items || []).filter((e) => !HIDDEN_EVENTS.includes(e.name)), ...ACTIVITY_EVENTS], loading } }
export function useIndustryEvents() { const { items, loading } = useSimple('/api/industry-events'); return { industryEvents: items, loading } }
export function useResearch() { const { items, loading } = useSimple('/api/research'); return { reports: items, loading } }

export function useClock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const tick = () => {
      const n = new Date(), p = v => String(v).padStart(2,'0')
      setTime(`${p(n.getHours())}:${p(n.getMinutes())}:${p(n.getSeconds())} CLT`)
    }
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id)
  }, [])
  return time
}