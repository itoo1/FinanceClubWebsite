import { Link } from 'react-router-dom'
import EventsBrowser from '../components/EventsBrowser'
import PageHero from '../components/PageHero'
import SplitText from '../components/SplitText'
import { byDate, IMAGES, VIDEOS } from '../content'
import { useEvents, useIndustryEvents } from '../hooks/useData'

export default function Eventos() {
  const { events } = useEvents()
  const { industryEvents } = useIndustryEvents()
  return (
    <>
      <PageHero
        title="Eventos y actividades"
        image={IMAGES.meeting}
        video={VIDEOS.events}
        panel="Sesiones semanales, talleres y conferencias. Acceso libre para todos los miembros."
      />

      <section className="section wrap">
        <SplitText className="h-lg navy" text="Calendario del club" />
        <div style={{ height: 40 }} />
        <EventsBrowser events={events} filters />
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
            {[...industryEvents].sort(byDate).map((ev, i) => (
              <article className="industry-card reveal" data-from={['left', 'tilt', 'right'][i % 3]} key={ev.id}>
                <div className="card-img mask" data-from="up">
                  <img src={ev.image} alt={ev.name} className="fill" loading="lazy" />
                </div>
                <div className="industry-body">
                  <small>{ev.organizer}</small>
                  <h3>{ev.name}</h3>
                  <p>{ev.desc}</p>
                  <span className="event-meta">{ev.day} {ev.month} · {ev.time}<br />{ev.location}</span>
                  {ev.link ? (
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
