import { useEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import PlainHero from '../components/PlainHero'
import { CLUB_NEWS, newsImage } from '../content'
import { useNews } from '../hooks/useData'

export default function Noticias() {
  const { news } = useNews()
  const [params, setParams] = useSearchParams()
  const { hash } = useLocation()
  const all = [...CLUB_NEWS, ...(news || [])]
  const sections = ['Todas', ...new Set(all.map((n) => n.section || n.tag))]
  const current = params.get('seccion') || 'Todas'
  const list = current === 'Todas' ? all : all.filter((n) => (n.section || n.tag) === current)
  const [lead, ...rest] = list

  // Lleva a la noticia enlazada (#n-id) cuando ya cargó la lista
  useEffect(() => {
    if (!hash || !all.length) return
    document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [hash, all.length])

  return (
    <>
      <PlainHero eyebrow="Noticias" title="Noticias y análisis">
        Lo último del club y de los mercados, escrito por los equipos del Finance Club.
      </PlainHero>

      <section className="wrap" style={{ paddingBottom: 112 }}>
        <div className="filters">
          <div className="tabs" role="group" aria-label="Filtrar por sección">
            {sections.map((s) => (
              <button key={s} className="tab" aria-pressed={current === s}
                onClick={() => setParams(s === 'Todas' ? {} : { seccion: s }, { preventScrollReset: true })}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {lead && (
          <article id={`n-${lead.id}`} className="news-lead reveal" data-from="up">
            <div className="card-img mask" data-from="left">
              <img src={newsImage(lead)} alt="" className="fill" />
            </div>
            <div>
              <div className="meta"><span>{lead.tag}</span><span>{lead.time}</span><span>{lead.readTime} de lectura</span></div>
              <h2>{lead.title}</h2>
              <p>{lead.excerpt}</p>
              <span className="event-meta">Por {lead.author}</span>
            </div>
          </article>
        )}

        <div className="cards" data-stagger="90">
          {rest.map((n, i) => (
            <article id={`n-${n.id}`} className="card reveal" data-from={['left', 'tilt', 'right'][i % 3]} key={n.id}>
              <div className="card-img">
                <img src={newsImage(n)} alt="" className="fill" loading="lazy" />
              </div>
              <div className="meta"><span>{n.tag}</span><span>{n.time}</span></div>
              <h3>{n.title}</h3>
              <p>{n.excerpt}</p>
              <div className="card-foot">
                <span className="event-meta">{n.author} · {n.readTime}</span>
                <span className="arrow" aria-hidden="true">→</span>
              </div>
            </article>
          ))}
        </div>
        {list.length === 0 && <p className="empty">Aún no hay noticias en esta sección.</p>}
      </section>
    </>
  )
}
