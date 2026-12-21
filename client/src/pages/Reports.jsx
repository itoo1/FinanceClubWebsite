import { Link, useSearchParams } from 'react-router-dom'
import PlainHero from '../components/PlainHero'
import { REPORT_AREAS, reportArea } from '../content'
import { useResearch } from '../hooks/useData'

export default function Reports() {
  const { reports, loading } = useResearch()
  const [params, setParams] = useSearchParams()
  const area = params.get('area') || 'Todos'
  const all = (reports || []).map((r) => ({ ...r, area: reportArea(r.area) }))
  const list = area === 'Todos' ? all : all.filter((r) => r.area === area)

  return (
    <>
      <PlainHero eyebrow="Reports" title="Trabajos de los equipos">
        Informes de Research, valorizaciones, estrategias cuantitativas y análisis de Trading elaborados por los miembros del club.
      </PlainHero>

      <section className="wrap" style={{ paddingBottom: 112 }}>
        <div className="filters">
          <div className="tabs" role="group" aria-label="Filtrar por área">
            {REPORT_AREAS.map((a) => (
              <button key={a} className="tab" aria-pressed={area === a}
                onClick={() => setParams(a === 'Todos' ? {} : { area: a }, { preventScrollReset: true })}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <div className="reports" data-stagger="120">
          {list.map((r, i) => (
            <article className="report reveal" data-from={i % 2 ? 'right' : 'left'} key={r.id}>
              <span className="tag tag--blue" style={{ justifySelf: 'start' }}>{r.area}</span>
              <h2>{r.title}</h2>
              <p>{r.abstract}</p>
              <div className="event-meta"><span>{r.author}</span><span> · </span><span>{r.date}</span><span> · </span><span>{r.pages} páginas</span></div>
              <Link to={`/contacto?informe=${encodeURIComponent(r.title)}`} className="btn btn--blue">Solicitar report →</Link>
            </article>
          ))}
        </div>
        {!loading && list.length === 0 && <p className="empty">Aún no hay reports en esta área.</p>}
      </section>
    </>
  )
}
