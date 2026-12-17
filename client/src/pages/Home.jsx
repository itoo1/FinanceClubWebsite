import { Link } from 'react-router-dom'
import CountUp from '../components/CountUp'
import EventsBrowser from '../components/EventsBrowser'
import Faq from '../components/Faq'
import Gallery from '../components/Gallery'
import HeroAnimated from '../components/HeroAnimated'
import JoinCta from '../components/JoinCta'
import Milestones from '../components/Milestones'
import NewsList from '../components/NewsList'
import Parallax from '../components/Parallax'
import Partners from '../components/Partners'
import Pillars from '../components/Pillars'
import SplitText from '../components/SplitText'
import Stats from '../components/Stats'
import Teams from '../components/Teams'
import Testimonials from '../components/Testimonials'
import Ticker from '../components/Ticker'
import { CLUB_NEWS, GALLERY, IMAGES, PARTNERS, VIDEOS, newsImage } from '../content'
import { useEvents, useMembers, useNews } from '../hooks/useData'

export default function Home() {
  const { members } = useMembers()
  const { events } = useEvents()
  const { news } = useNews()
  const allNews = [...CLUB_NEWS, ...(news || [])]
  const featured = allNews[0]

  return (
    <>
      <HeroAnimated
        eyebrow="Finance Club · Universidad de Concepción"
        title="Juntos, convertimos ideas en impacto"
        intro="Somos el Finance Club de la Universidad de Concepción: estudiantes que investigan los mercados con datos, modelos cuantitativos y programación, y convierten esas ideas en estrategias de inversión."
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

      <section className="about reveal" data-from="zoom" style={{ marginTop: 24 }}>
        <div className="about-side">
          <div className="eyebrow reveal" data-from="left" style={{ '--d': '200ms' }}>Sobre el club</div>
          <ul className="about-facts" data-stagger="120">
            <li className="reveal" data-from="left"><strong>UdeC</strong><span>Universidad de Concepción · FACEA</span></li>
            <li className="reveal" data-from="left"><strong>4</strong><span>Equipos de análisis</span></li>
            <li className="reveal" data-from="left"><strong>Quant</strong><span>Datos, modelos y programación</span></li>
          </ul>
        </div>
        <div>
          <SplitText
            className="h-md"
            text="Potenciamos el desarrollo profesional en la industria financiera. Conectamos a la Universidad de Concepción con la industria."
            delay={200}
          />
          <p className="lead reveal about-lead" data-from="up" style={{ '--d': '700ms' }}>
            Investigamos los mercados con el mismo rigor que una mesa cuantitativa: hipótesis claras, datos limpios,
            backtesting y revisión entre equipos. Y llevamos ese trabajo a charlas, visitas y proyectos con la industria.
          </p>
          <div className="reveal" data-from="up" style={{ '--d': '900ms', marginTop: 36 }}>
            <Link to="/club" className="btn btn--blue">Conoce el club</Link>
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
            <p className="lead reveal" data-from="right">
              Cada miembro se integra a un equipo de trabajo con proyectos, entregables y mentores durante el semestre.
            </p>
          </div>
          <Teams />
        </div>
      </section>

      {/* Investigación cuantitativa */}
      <section className="section wrap">
        <div className="media-split">
          <Parallax className="img" image={IMAGES.quant} alt="Código y datos de mercado en pantalla" from="left" speed={0.08} />
          <div>
            <div className="eyebrow reveal" data-from="up">Investigación cuantitativa</div>
            <SplitText className="h-lg" text={'Estrategias de\ninversión propias'} />
            <p className="lead reveal" data-from="up" style={{ margin: '24px 0' }}>
              Formulamos hipótesis sobre el mercado, las probamos con datos históricos y solo conservamos lo que
              resiste el backtesting. Cada estrategia interna se documenta, se revisa entre equipos y se mide con disciplina.
            </p>
            <ul className="checks reveal" data-from="up">
              <li>Modelos estadísticos y series de tiempo</li>
              <li>Backtesting riguroso y gestión del riesgo</li>
              <li>Programación aplicada a datos de mercado</li>
            </ul>
            <Link to="/club#equipos" className="btn btn--blue reveal" data-from="up">Conoce los equipos →</Link>
          </div>
        </div>
      </section>

      {/* Noticias */}
      {featured && (
        <section className="section section--gray">
          <div className="wrap">
            <div className="split" style={{ marginBottom: 56 }}>
              <SplitText className="h-lg" text={'Noticias\ny análisis'} />
              <div className="reveal" data-from="right">
                <p className="lead">Lo último del club y de los mercados, escrito por nuestros equipos de Research.</p>
                <Link to="/noticias" className="btn btn--blue">Ver todas</Link>
              </div>
            </div>
            <div className="news-feature">
              <Link to={`/noticias#n-${featured.id}`} className="card card--feature reveal" data-from="left">
                <div className="card-img mask" data-from="up">
                  <img src={newsImage(featured)} alt="" className="fill" loading="lazy" />
                </div>
                <div className="meta"><span>{featured.tag}</span><span>{featured.time}</span></div>
                <h3>{featured.title}</h3>
                <p>{featured.excerpt}</p>
              </Link>
              <NewsList items={allNews.slice(1, 6)} />
            </div>
          </div>
        </section>
      )}

      <section className="section wrap news">
        <div className="news-head">
          <SplitText className="h-lg" text={'Próximos\neventos'} />
          <p className="reveal" data-from="left" style={{ '--d': '300ms', margin: '28px 0' }}>
            Talleres, certificaciones, competencias y charlas con la industria.
          </p>
          <Link to="/eventos" className="btn btn--blue reveal" data-from="left">Ver calendario</Link>
        </div>
        <div>
          <EventsBrowser events={events} limit={4} />
        </div>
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
              Instituciones y empresas que respaldan la formación financiera del club y la proyección profesional de sus miembros.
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

      <section className="section wrap" style={{ paddingTop: 24 }}>
        <div className="label reveal" data-from="left" style={{ marginBottom: 32 }}>Lo que dicen nuestros miembros</div>
        <Testimonials />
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
