import React, { Suspense, lazy } from 'react'
import { useMarket } from '../hooks/useData'
import { useScrollReveal } from '../hooks/useEffects'
import s from './Mercados.module.css'

// La terminal (motor + paneles) se carga como módulo aparte: no pesa en el resto del sitio.
const QuantTerminal = lazy(() => import('../lab/Terminal').then(m => ({ default: m.QuantTerminal })))

const FALLBACK = [
  {sym:'IPSA',price:6847,chg:0.84,high:6900,low:6800},{sym:'USD/CLP',price:924.5,chg:-0.21,high:929,low:918},
  {sym:'S&P 500',price:5482,chg:0.37,high:5501,low:5460},{sym:'NASDAQ',price:19204,chg:0.52,high:19300,low:19100},
  {sym:'DAX',price:18920,chg:0.52,high:19000,low:18840},{sym:'IBEX 35',price:11432,chg:0.84,high:11480,low:11380},
  {sym:'EUR/USD',price:1.0842,chg:-0.08,high:1.088,low:1.081},{sym:'BTC/USD',price:67840,chg:2.11,high:68500,low:65900},
  {sym:'Oro',price:2341,chg:-0.14,high:2355,low:2330},{sym:'WTI',price:78.42,chg:1.02,high:79.1,low:77.8},
  {sym:'Cobre',price:4.58,chg:0.73,high:4.62,low:4.51},{sym:'VIX',price:14.23,chg:-0.31,high:14.9,low:13.8},
]

const HOW = [
  { n: '01', t: 'Datos reales', b: 'Barras de 5 minutos de 18 instrumentos —índices, divisas, materias primas, cripto y acciones— leídas desde Yahoo Finance y actualizadas cada minuto.' },
  { n: '02', t: 'Señales con probabilidad', b: 'Cuatro estrategias cuantitativas evalúan cada barra: tendencia, reversión, ruptura y arbitraje estadístico de pares. Cada señal trae probabilidad, retorno esperado en R y tamaño Kelly.' },
  { n: '03', t: 'Operaciones de práctica', b: 'El motor lleva cada posición hasta el cierre —stop, objetivo, break-even o tiempo— sin dinero real. Así se mide qué funciona antes de llevarlo a un mercado de verdad.' },
]

function fmt(price, sym) {
  if (['EUR/USD','Cobre','VIX'].includes(sym)) return price.toFixed(2)
  if (price >= 1000) return price.toLocaleString('es-CL',{maximumFractionDigits:1})
  return price.toFixed(2)
}

function TerminalLoading() {
  return (
    <div className={s.termLoading}>
      <span className={s.termLoadingDot} />
      Cargando terminal…
    </div>
  )
}

export default function Mercados() {
  const { quotes, loading, updatedAt, refresh } = useMarket()
  useScrollReveal()
  const live    = quotes.length >= 4
  const display = live ? quotes : FALLBACK

  return (
    <main className={s.page}>

      {/* ── Aviso: plataforma simulada ── */}
      <div className={s.notice}>
        <div className={s.noticeInner}>
          <span className={s.noticeTag}><span className={s.noticeDot} />FC Lab</span>
          <span className={s.noticeText}>
            Plataforma educativa. Precios reales de Yahoo Finance (pueden venir con retraso); las señales y operaciones
            son de práctica, generadas por el motor del Club, y no constituyen recomendaciones de inversión.
          </span>
        </div>
      </div>

      {/* ── Terminal en vivo ── */}
      <section className={s.termSection}>
        <div className={`q-root ${s.termFrame}`}>
          <Suspense fallback={<TerminalLoading />}>
            <QuantTerminal />
          </Suspense>
        </div>
      </section>

      {/* ── Cómo funciona ── */}
      <section className={s.how}>
        <div className={s.howInner}>
          <div className={s.howHead}>
            <div className={s.sectionLabel}>Cómo funciona</div>
            <h2 className={s.sectionTitle}>Datos reales,<br /><em>operaciones de práctica</em></h2>
          </div>
          <div className={s.howGrid}>
            {HOW.map(h => (
              <div key={h.n} className={`${s.howCard} reveal`}>
                <div className={s.howNum}>{h.n}</div>
                <h3 className={s.howTitle}>{h.t}</h3>
                <p className={s.howBody}>{h.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mercados reales (referencia) ── */}
      <section className={s.real}>
        <div className={s.realInner}>
          <div className={s.realHead}>
            <div>
              <div className={s.sectionLabel}>Referencia</div>
              <h2 className={s.sectionTitle}>Mercados <em>reales</em></h2>
            </div>
            <div className={s.realMeta}>
              <span className={`${s.liveTag} ${live ? s.liveOn : s.liveOff}`}>
                <span className={s.liveDot} />{live ? 'En vivo' : 'Diferido'}
              </span>
              {updatedAt && <span className={s.updated}>Actualizado {new Date(updatedAt).toLocaleTimeString('es-CL')}</span>}
              <button type="button" className={s.refreshBtn} onClick={refresh}>↺ Actualizar</button>
            </div>
          </div>

          <table className={s.table}>
            <thead>
              <tr>
                <th>Instrumento</th>
                <th className={s.right}>Precio</th>
                <th className={s.right}>Cambio</th>
                <th className={`${s.right} ${s.hideSm}`}>Máx. día</th>
                <th className={`${s.right} ${s.hideSm}`}>Mín. día</th>
              </tr>
            </thead>
            <tbody>
              {(loading ? FALLBACK : display).map(q => {
                const up = Number(q.chg) >= 0
                return (
                  <tr key={q.sym}>
                    <td className={s.symCell}>{q.sym}</td>
                    <td className={`${s.right} ${s.price}`}>{fmt(q.price, q.sym)}</td>
                    <td className={`${s.right} ${up ? s.up : s.dn}`}>
                      {up ? '▲' : '▼'} {Math.abs(Number(q.chg)).toFixed(2)}%
                    </td>
                    <td className={`${s.right} ${s.muted} ${s.hideSm}`}>{q.high ? fmt(q.high, q.sym) : '—'}</td>
                    <td className={`${s.right} ${s.muted} ${s.hideSm}`}>{q.low  ? fmt(q.low,  q.sym) : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className={s.disclaimer}>Fuente: Yahoo Finance. Información con fines educativos.</div>
        </div>
      </section>
    </main>
  )
}
