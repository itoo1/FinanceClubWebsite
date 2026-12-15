import React, { Suspense, lazy, useRef, useState, useEffect } from 'react'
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

const LAB_STATS = [
  { k: '18', l: 'Instrumentos', d: 'Índices, divisas, materias primas, cripto y acciones' },
  { k: '4',  l: 'Estrategias', d: 'Tendencia, reversión, ruptura y arbitraje estadístico' },
  { k: '3',  l: 'Pares cointegrados', d: 'KO/PEP · ES/NQ · EUR/GBP' },
  { k: '95 %', l: 'VaR paramétrico', d: 'Riesgo agregado en R, con Kelly y correlaciones' },
]

const HOW = [
  { n: '01', t: 'Un mercado con estructura', b: 'Factor de mercado con betas, volatilidad estocástica, regímenes de tendencia y rango, saltos y pares cointegrados. Suficiente estructura para que una estrategia tenga algo que encontrar.' },
  { n: '02', t: 'Señales con probabilidad', b: 'Cada estrategia propone operaciones con probabilidad calibrada contra su historial, retorno esperado en múltiplos de R y tamaño Kelly. Las que no superan el umbral se filtran.' },
  { n: '03', t: 'Gestión hasta el cierre', b: 'Stop, objetivo, break-even tras +1R, salida por tiempo o por reversión. Un cortacircuitos pausa cualquier estrategia que entre en una mala racha.' },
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

  const frame = useRef(null)
  const [full, setFull] = useState(false)
  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === frame.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen?.()
    else frame.current?.requestFullscreen?.()
  }

  return (
    <main className={s.page}>

      {/* ── Encabezado editorial ── */}
      <header className={s.hero}>
        <div className={s.heroInner}>
          <div className={s.heroText}>
            <div className={s.eyebrow}><span className={s.eyebrowDot} />FC Lab · Entorno simulado</div>
            <h1 className={s.title}>Simulador de <em>mercados</em></h1>
            <p className={s.lead}>
              El entorno de práctica del Finance Club. Un motor que simula 18 instrumentos y corre cuatro
              estrategias cuantitativas en tiempo real: emite señales, gestiona posiciones y mide el riesgo,
              para aprender a leer un mercado antes de operar uno real.
            </p>
          </div>
          <div className={s.heroStats}>
            {LAB_STATS.map(m => (
              <div key={m.l} className={s.heroStat}>
                <div className={s.heroStatK}>{m.k}</div>
                <div className={s.heroStatL}>{m.l}</div>
                <div className={s.heroStatD}>{m.d}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ── Terminal en vivo ── */}
      <section className={s.termSection}>
        <div className={s.termChrome}>
          <div className={s.termChromeLeft}>
            <span className={s.termMark}>FC</span>
            <span className={s.termName}>Terminal FC Lab</span>
            <span className={s.termSep} />
            <span className={s.termTag}>Datos sintéticos · tiempo acelerado ×60</span>
          </div>
          <div className={s.termChromeRight}>
            <span className={s.termHint}>Pasa el cursor sobre la terminal para usar ↑ ↓ y F</span>
            <button type="button" className={s.termFullBtn} onClick={toggleFull}>
              {full ? 'Salir de pantalla completa' : 'Pantalla completa ⤢'}
            </button>
          </div>
        </div>
        <div ref={frame} className={`q-root ${s.termFrame}`}>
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
            <h2 className={s.sectionTitle}>Un mercado riguroso,<br /><em>sin riesgo real</em></h2>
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
          <p className={s.howNote}>
            Los precios, señales y resultados del simulador son <strong>sintéticos</strong>: no son precios reales
            ni recomendaciones de inversión. El motor arranca desde cotizaciones reales del día y desde ahí simula.
          </p>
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
