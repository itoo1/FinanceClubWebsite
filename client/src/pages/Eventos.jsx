import { Link } from 'react-router-dom'
import EventsBrowser from '../components/EventsBrowser'
import PageHero from '../components/PageHero'
import SplitText from '../components/SplitText'
import { ACTIVITIES, byDate, IMAGES, VIDEOS } from '../content'
import { useEvents, useIndustryEvents } from '../hooks/useData'

// Del más nuevo al más antiguo, considerando el año
const newestFirst = (a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || byDate(b, a)

export default function Eventos() {
  const { events } = useEvents()
  const { industryEvents } = useIndustryEvents()
  return (
    <>
      <PageHero
        title="Eventos y actividades"
        image={IMAGES.meeting}
        video={VIDEOS.events}
        panel="Reuniones mensuales, talleres y conferencias. Acceso libre para todos los miembros."
      />

      <section className="section wrap">
        <EventsBrowser events={events} sidebar title="Eventos realizados" />
      </section>

      <section className="section wrap" id="actividades" style={{ paddingTop: 0 }}>
        <div className="split" style={{ marginBottom: 56 }}>
          <SplitText className="h-lg" text={'Actividades\ndestacadas'} />
          <p className="lead reveal" data-from="right">
            Competencias, charlas y visitas que el club ya realizó con la industria y la academia.
          </p>
        </div>
        <div className="act-feature reveal" data-from="up">
          <div className="act-img act-img--feature"><img src={ACTIVITIES[0].img} alt={ACTIVITIES[0].title} loading="lazy" style={{ objectPosition: ACTIVITIES[0].pos }} /></div>
          <div className="act-text">
            <span className="act-meta">{ACTIVITIES[0].date} · {ACTIVITIES[0].tag}</span>
            <h3>{ACTIVITIES[0].title}</h3>
            <p>{ACTIVITIES[0].body}</p>
          </div>
        </div>
        <div className="act-grid" data-stagger="110">
          {ACTIVITIES.slice(1).map((a) => (
            <article className="act-card reveal" data-from="up" key={a.title}>
              <div className="act-img"><img src={a.img} alt={a.title} loading="lazy" style={a.pos ? { objectPosition: a.pos } : undefined} /></div>
              <span className="act-meta">{a.date} · {a.tag}</span>
              <h3>{a.title}</h3>
              <p>{a.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section section--gray" id="industria">
        <div className="wrap">
          <div className="split" style={{ marginBottom: 56 }}>
            <SplitText className="h-lg" text={'Eventos de\nla industria'} />
            <p className="lead reveal" data-from="right">
              Conferencias y charlas organizadas por instituciones externas. No son actividades oficiales del club: si te interesa asistir, contáctanos y te ayudamos a coordinar tu participación.
            </p>
          </div>
          <div className="industry" data-stagger="140">
            {[...industryEvents].sort(newestFirst).map((ev, i) => (
              <article className="industry-card reveal" data-from={['left', 'tilt', 'right'][i % 3]} key={ev.id}>
                <div className="card-img mask" data-from="up">
                  <img src={ev.image} alt={ev.name} className="fill" loading="lazy" />
                </div>
                <div className="industry-body">
                  <small>{ev.organizer}</small>
                  <h3>{ev.name}</h3>
                  <p>{ev.desc}</p>
                  <span className="event-meta">{ev.month ? [[ev.day, ev.month, ev.year].filter(Boolean).join(' '), ev.time].filter(Boolean).join(' · ') : 'Fecha por confirmar'}<br />{ev.location}</span>
                  {ev.closed ? (
                    <span className="event-closed">{ev.closed}</span>
                  ) : ev.link ? (
                    <a href={ev.link} target="_blank" rel="noopener noreferrer" className="btn btn--blue">Inscribirme →</a>
                  ) : (
                    <Link to={`/contacto?evento=${encodeURIComponent(ev.name)}`} className="btn btn--blue">¿Te interesa? Contáctanos →</Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
