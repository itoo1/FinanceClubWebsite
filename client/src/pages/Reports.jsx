import { Link, useSearchParams } from 'react-router-dom'
import PlainHero from '../components/PlainHero'
import { REPORT_AREAS, reportArea } from '../content'
import { useResearch } from '../hooks/useData'

export default function Reports() {
  const { reports, loading } = useResearch()
  const [params, setParams] = useSearchParams()
  const area = params.get('area') || 'Todos'
  const all = (reports || []).map((r) => ({ ...r, area: reportArea(r.area) }))
  const count = (a) => (a === 'Todos' ? all.length : all.filter((r) => r.area === a).length)
  const list = area === 'Todos' ? all : all.filter((r) => r.area === area)

  return (
    <>
      <PlainHero eyebrow="Reports" title="Trabajos de los equipos">
        Informes de Research, valorizaciones, estrategias cuantitativas y análisis de Trading elaborados por los miembros del club.
      </PlainHero>

      <section className="wrap" style={{ paddingTop: 56, paddingBottom: 128 }}>
        <div className="ev-layout">
          <aside className="ev-side">
            <h2>Áreas</h2>
            <ul>
              {REPORT_AREAS.map((a) => (
                <li key={a}>
                  <button type="button" className={`ev-cat${area === a ? ' is-active' : ''}`} aria-pressed={area === a}
                    onClick={() => setParams(a === 'Todos' ? {} : { area: a }, { preventScrollReset: true })}>
                    <span>{a}</span>
                    <small>{count(a)}</small>
                  </button>
                </li>
              ))}
            </ul>
            <p className="rep-note">Los reports completos se comparten a pedido. Escríbenos y te enviamos el documento.</p>
          </aside>

          <div className="ev-main">
            <h2 className="ev-heading">{area === 'Todos' ? 'Últimos reports' : area}</h2>
            <div className="rep-list" data-stagger="110">
              {list.map((r) => (
                <div className="reveal" data-from="up" key={r.id}>
                  <Link to={`/contacto?informe=${encodeURIComponent(r.title)}`} className="rep-row">
                    <span className="rep-meta">
                      <span className="rep-area">{r.area}</span>
                      <span>{r.date}</span>
                    </span>
                    <span className="rep-body">
                      <span className="rep-title">{r.title}</span>
                      <span className="rep-abstract">{r.abstract}</span>
                      <span className="rep-by">{r.author} · {r.pages} páginas</span>
                    </span>
                    <span className="rep-cta">Solicitar <span aria-hidden="true">→</span></span>
                  </Link>
                </div>
              ))}
            </div>
            {!loading && list.length === 0 && <p className="empty">Aún no hay reports en esta área.</p>}
          </div>
        </div>
      </section>
    </>
  )
}
