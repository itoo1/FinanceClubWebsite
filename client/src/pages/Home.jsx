import { Link } from 'react-router-dom'
import CountUp from '../components/CountUp'
import EventsBrowser from '../components/EventsBrowser'
import Faq from '../components/Faq'
import Gallery from '../components/Gallery'
import HeroAnimated from '../components/HeroAnimated'
import JoinCta from '../components/JoinCta'
import Milestones from '../components/Milestones'
import Parallax from '../components/Parallax'
import Partners from '../components/Partners'
import Pillars from '../components/Pillars'
import SplitText from '../components/SplitText'
import Stats from '../components/Stats'
import Teams from '../components/Teams'
import Ticker from '../components/Ticker'
import { GALLERY, IMAGES, PARTNERS, VIDEOS } from '../content'
import { useEvents, useMembers } from '../hooks/useData'

export default function Home() {
  const { members } = useMembers()
  const { events } = useEvents()

  return (
    <>
      <HeroAnimated
        eyebrow="Finance Club · Universidad de Concepción"
        title="Juntos, convertimos ideas en impacto"
        intro="Somos el Finance Club de la Universidad de Concepción: una organización estudiantil que potencia a la próxima generación de profesionales en la industria financiera."
        video={VIDEOS.hero}
        poster={IMAGES.towers}
      >
        <div className="hero-actions">
          <Link to="/contacto" className="btn btn--blue">Únete al club</Link>
          <Link to="/club" className="link-underline hero-link">Conoce el club →</Link>
        </div>
      </HeroAnimated>

      <div className="wrap" style={{ marginTop: 24 }}>
        <Ticker />
      </div>

      <section className="about about--citadel reveal" data-from="zoom" style={{ marginTop: 24 }}>
        <div className="about-label reveal" data-from="left" style={{ '--d': '200ms' }}>Sobre el club</div>
        <div className="about-body">
          <p className="about-statement reveal" data-from="up" style={{ '--d': '300ms' }}>
            Potenciamos el desarrollo profesional de los estudiantes de la Universidad de Concepción en la industria
            financiera. Analizamos los mercados con datos, método y revisión cruzada, como lo haría una firma de inversión
            profesional, y llevamos ese trabajo a charlas, visitas y proyectos con la industria.
          </p>
          <div className="reveal" data-from="up" style={{ '--d': '600ms' }}>
            <Link to="/club" className="btn btn--blue about-btn">Conoce el club</Link>
          </div>
        </div>
      </section>

      <div className="wrap">
        <Stats
          items={[
            { value: <CountUp to={members.length || 30} />, text: 'Miembros activos este semestre', note: 'Directiva y cuatro equipos de análisis' },
            { value: <CountUp to={PARTNERS.length} />, text: 'Instituciones y empresas que respaldan al club' },
            { value: <CountUp to={GALLERY.length} suffix={<sup>+</sup>} />, text: 'Charlas, visitas y networking con la industria en 2026' },
            { value: <CountUp to={4} />, text: 'Equipos de trabajo: Quantitative, Valuation, Trading y Research' },
          ]}
        />
      </div>

      <section className="dark">
        <div className="glow" aria-hidden="true" />
        <div className="wrap split" style={{ paddingBottom: 0 }}>
          <SplitText className="h-lg" text={'Formando analistas\ncon criterio propio'} />
          <div className="reveal" data-from="right" style={{ '--d': '300ms' }}>
            <p className="lead">
              Desde 2026 cultivamos el pensamiento crítico y las habilidades técnicas necesarias para navegar la
              complejidad de los mercados modernos. Datos, modelos y disciplina: el mercado como un problema a resolver.
            </p>
            <Link to="/club#pilares" className="btn btn--white">Nuestros pilares</Link>
          </div>
        </div>
        <div className="wrap" style={{ paddingBottom: 120 }}>
          <Pillars />
        </div>
        <div className="wrap" style={{ paddingBottom: 120 }}>
          <div className="split" style={{ marginBottom: 48 }}>
            <SplitText className="h-lg" text={'Cuatro equipos,\nun mismo rigor'} />
            <div className="reveal" data-from="right">
              <p className="lead">
                Cada miembro se integra a un equipo de trabajo con proyectos y entregables durante el semestre.
              </p>
              <Link to="/directorio" className="btn btn--blue split-cta">Ver el directorio</Link>
            </div>
          </div>
          <Teams />
        </div>
      </section>

      {/* Trabajo de los equipos */}
      <section className="section wrap">
        <div className="media-split">
          <Parallax className="img" image="/images/galeria/bloomberg-terminal.jpg" alt="Miembros del club trabajando en terminales Bloomberg" from="left" speed={0.08} />
          <div>
            <div className="eyebrow reveal" data-from="up">Trabajo de los equipos</div>
            <SplitText className="h-lg" text={'Del análisis\na la decisión'} />
            <p className="lead reveal" data-from="up" style={{ margin: '24px 0' }}>
              Cada equipo entrega trabajo concreto durante el semestre. Todo se documenta, se revisa entre equipos
              y se presenta al club antes de publicarse.
            </p>
            <ul className="team-work reveal" data-from="up">
              <li><b>Quantitative</b><span>Estrategias de inversión internas probadas con backtesting</span></li>
              <li><b>Valuation</b><span>Valorizaciones por DCF y múltiplos de empresas chilenas</span></li>
              <li><b>Trading</b><span>Gestión de riesgo y torneos interuniversitarios</span></li>
              <li><b>Research</b><span>Informes macro, sectoriales y de política monetaria</span></li>
            </ul>
            <Link to="/reports" className="btn btn--blue reveal" data-from="up">Ver los reports →</Link>
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="split" style={{ marginBottom: 48 }}>
          <SplitText className="h-lg" text={'Próximos\neventos'} />
          <div className="reveal" data-from="right">
            <p className="lead">Talleres, certificaciones, competencias y charlas con la industria.</p>
            <Link to="/eventos" className="btn btn--blue split-cta">Ver calendario</Link>
          </div>
        </div>
        <EventsBrowser events={events} limit={3} />
      </section>

      <section className="dark">
        <div className="glow" aria-hidden="true" />
        <div className="wrap" style={{ paddingBottom: 120 }}>
          <div className="split" style={{ marginBottom: 56 }}>
            <SplitText className="h-lg" text={'Nuestra\nhistoria'} />
            <p className="lead reveal" data-from="right">Un año intenso: de un grupo de estudiantes en el Laboratorio de Finanzas a un club conectado con la industria.</p>
          </div>
          <Milestones />
        </div>
      </section>

      <section className="section section--gray">
        <div className="wrap">
          <div className="split" style={{ marginBottom: 56 }}>
            <SplitText className="h-lg" text={'Nuestros\ncolaboradores'} />
            <p className="lead reveal" data-from="right">
              Instituciones y empresas que apoyaron la formación financiera del club y la proyección profesional de sus miembros.
            </p>
          </div>
          <Partners />
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 96 }}>
        <div className="wrap split">
          <SplitText className="h-lg" text={'Nuestras\nexperiencias'} />
          <p className="lead reveal" data-from="right">
            Charlas, visitas y sesiones de networking con las principales firmas de la industria financiera latinoamericana.
          </p>
        </div>
        <Gallery />
      </section>

      <section className="section section--gray">
        <div className="wrap split">
          <div>
            <SplitText className="h-lg" text={'Preguntas\nfrecuentes'} />
            <p className="lead reveal" data-from="left" style={{ marginTop: 24 }}>
              ¿Tienes otra duda? Escríbenos y te respondemos.
            </p>
            <Link to="/contacto" className="btn btn--blue reveal" data-from="left">Contáctanos</Link>
          </div>
          <Faq />
        </div>
      </section>

      <JoinCta />
    </>
  )
}
