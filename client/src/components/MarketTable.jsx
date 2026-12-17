import { useEffect, useRef, useState } from 'react'
import { fmtPrice } from '../content'
import { useMarket } from '../hooks/useData'

const GROUPS = [
  { key: 'indices', title: 'Índices' },
  { key: 'divisas', title: 'Divisas y cripto' },
  { key: 'commodities', title: 'Commodities' },
  { key: 'acciones', title: 'Acciones' },
]

export default function MarketTable() {
  const { quotes, live, updatedAt, refresh } = useMarket()
  const prev = useRef({})
  const [flash, setFlash] = useState({})

  // Destella la fila cuando cambia el precio
  useEffect(() => {
    const f = {}
    for (const q of quotes) {
      const p = prev.current[q.sym]
      if (p !== undefined && p !== q.price) f[q.sym] = q.price > p ? 'up' : 'down'
      prev.current[q.sym] = q.price
    }
    setFlash(f)
  }, [quotes])

  return (
    <>
      <div className="market-head">
        <span className={`live-pill${live ? ' live' : ''}`}>{live ? 'En vivo · Yahoo Finance' : 'Valores referenciales'}</span>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          {updatedAt && <span className="event-meta">Actualizado {new Date(updatedAt).toLocaleTimeString('es-CL')}</span>}
          <button className="btn btn--blue" onClick={refresh}>↻ Actualizar</button>
        </div>
      </div>
      {GROUPS.map((g) => {
        const rows = quotes.filter((q) => q.group === g.key)
        if (!rows.length) return null
        return (
          <section key={g.key} id={g.key} style={{ marginTop: 56 }}>
            <h2 className="group-title reveal" data-from="left">{g.title}</h2>
            <div className="table-wrap reveal" data-from="up">
              <table className="market-table">
                <thead>
                  <tr>
                    <th>Instrumento</th>
                    <th className="num">Precio</th>
                    <th className="num">Cambio</th>
                    <th className="num hide-m">Máx. día</th>
                    <th className="num hide-m">Mín. día</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((q) => (
                    <tr key={q.sym} className={flash[q.sym] ? `flash-${flash[q.sym]}` : undefined}>
                      <td>{q.sym}</td>
                      <td className="num">{fmtPrice(q.price, q.sym)}</td>
                      <td className={`num ${q.chg >= 0 ? 'up' : 'down'}`}>{q.chg >= 0 ? '▲' : '▼'} {Math.abs(q.chg).toFixed(2)}%</td>
                      <td className="num muted hide-m">{q.high ? fmtPrice(q.high, q.sym) : '—'}</td>
                      <td className="num muted hide-m">{q.low ? fmtPrice(q.low, q.sym) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )
      })}
      <p className="event-meta" style={{ marginTop: 32 }}>Fuente: Yahoo Finance. Información con fines educativos; no constituye recomendación de inversión.</p>
    </>
  )
}
