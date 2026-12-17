import { Link, useSearchParams } from 'react-router-dom'
import PlainHero from '../components/PlainHero'
import { RESEARCH_AREAS } from '../content'
import { useResearch } from '../hooks/useData'

export default function Research() {
  const { reports, loading } = useResearch()
  const [params, setParams] = useSearchParams()
  const area = params.get('area') || 'Todos'
  const list = area === 'Todos' ? reports : reports.filter((r) => r.area === area)

  return (
    <>
      <PlainHero eyebrow="Research" title="Informes de análisis">
        Publicaciones elaboradas por los analistas del club. Acceso libre para miembros registrados.
      </PlainHero>

      <section className="wrap" style={{ paddingBottom: 112 }}>
        <div className="filters">
          <div className="tabs" role="group" aria-label="Filtrar por área">
            {RESEARCH_AREAS.map((a) => (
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
              <Link to={`/contacto?informe=${encodeURIComponent(r.title)}`} className="btn btn--blue">Solicitar informe →</Link>
            </article>
          ))}
        </div>
        {!loading && list.length === 0 && <p className="empty">Aún no hay informes en esta área.</p>}
      </section>
    </>
  )
}
