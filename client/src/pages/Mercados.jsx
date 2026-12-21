import { Suspense, lazy } from 'react'
import MarketTable from '../components/MarketTable'
import SplitText from '../components/SplitText'
import Ticker from '../components/Ticker'

// La terminal (motor + paneles) se carga como módulo aparte: no pesa en el resto del sitio.
const QuantTerminal = lazy(() => import('../lab/Terminal').then((m) => ({ default: m.QuantTerminal })))

const HOW = [
  { num: '01', area: 'Datos', title: 'Datos reales', body: 'Barras de 5 minutos de 18 instrumentos —índices, divisas, materias primas, cripto y acciones— leídas desde Yahoo Finance y actualizadas cada minuto.' },
  { num: '02', area: 'Señales', title: 'Señales con probabilidad', body: 'Cuatro estrategias cuantitativas evalúan cada barra: tendencia, reversión, ruptura y arbitraje estadístico de pares. Cada señal trae probabilidad, retorno esperado en R y tamaño Kelly.' },
  { num: '03', area: 'Práctica', title: 'Operaciones de práctica', body: 'El motor lleva cada posición hasta el cierre —stop, objetivo, break-even o tiempo— sin dinero real. Así se mide qué funciona antes de llevarlo a un mercado de verdad: nuestro portafolio en Bloomberg.' },
]

export default function Mercados() {
  return (
    <>
      <div className="lab-notice">
        <div className="wrap lab-notice-inner">
          <span className="lab-tag"><i />FC Lab</span>
          <span>
            Plataforma educativa. Precios reales de Yahoo Finance (pueden venir con retraso); las señales y operaciones
            son de práctica, generadas por el motor del Club, y no constituyen recomendaciones de inversión.
          </span>
        </div>
      </div>

      <section className="lab-section">
        <div className="q-root lab-frame">
          <Suspense fallback={<div className="lab-loading"><i />Cargando terminal…</div>}>
            <QuantTerminal />
          </Suspense>
        </div>
      </section>

      <section className="section section--light section--gray" id="como-funciona" style={{ marginTop: 64 }}>
        <div className="wrap split">
          <SplitText className="h-lg navy" text={'Datos reales,\noperaciones de práctica'} />
          <p className="lead reveal" data-from="right">Una herramienta de apoyo del equipo Quantitative para probar ideas con datos de mercado sin arriesgar dinero.</p>
        </div>
        <div className="wrap" style={{ paddingTop: 48 }}>
          <div className="pillars pillars--3" data-stagger="140">
            {HOW.map((h, i) => (
              <div className="pillar reveal" data-from={['left', 'tilt', 'right'][i]} key={h.num}>
                <small>{h.num} / {h.area}</small>
                <h3>{h.title}</h3>
                <p>{h.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap" style={{ marginTop: 24 }}><Ticker /></div>

      <section className="section wrap" id="cotizaciones" style={{ paddingTop: 72 }}>
        <div className="eyebrow">Referencia</div>
        <SplitText className="h-lg navy" text="Mercados reales" />
        <div style={{ height: 32 }} />
        <MarketTable />
      </section>
    </>
  )
}
