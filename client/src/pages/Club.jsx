import { Link } from 'react-router-dom'
import BoardGrid from '../components/BoardGrid'
import Faq from '../components/Faq'
import Gallery from '../components/Gallery'
import JoinCta from '../components/JoinCta'
import Milestones from '../components/Milestones'
import PageHero from '../components/PageHero'
import Parallax from '../components/Parallax'
import Partners from '../components/Partners'
import Pillars from '../components/Pillars'
import SplitText from '../components/SplitText'
import Teams from '../components/Teams'
import { VIDEOS, isBoard } from '../content'
import { useMembers } from '../hooks/useData'

export default function Club() {
  const { members } = useMembers()
  return (
    <>
      <PageHero
        title="El Club"
        image="/images/club-hero.jpg"
        video={VIDEOS.club}
        panel="El club de finanzas de la Facultad de Ciencias Económicas y Administrativas (FACEA) de la Universidad de Concepción."
      />

      <section className="section wrap" id="sobre">
        <div className="split">
          <SplitText className="h-lg" text={'Donde el rigor\nse encuentra\ncon la práctica'} />
          <div className="split-body" data-stagger="150">
            <p className="reveal" data-from="right">Finance Club es una comunidad de estudiantes que investiga los mercados con datos, modelos cuantitativos y programación.</p>
            <p className="reveal" data-from="right">Potenciamos el desarrollo profesional en la industria financiera y conectamos a la Universidad de Concepción con bancos, gestoras, consultoras e instituciones académicas de primer nivel.</p>
            <p className="reveal" data-from="right">Abiertos a todos los estudiantes interesados en mercados, matemáticas, estadística y programación.</p>
          </div>
        </div>
        <blockquote className="quote reveal" data-from="blur" style={{ marginTop: 96 }}>
          Desde 2026, cultivamos el pensamiento crítico y las habilidades técnicas necesarias para navegar la complejidad de los mercados modernos. <strong>Datos, modelos y disciplina.</strong>
        </blockquote>
      </section>

      <section className="section section--light section--gray" id="pilares">
        <div className="wrap">
          <SplitText className="h-lg navy" text="Nuestros pilares" />
          <Pillars />
        </div>
      </section>

      <section className="dark" id="equipos">
        <div className="glow" aria-hidden="true" />
        <div className="wrap" style={{ paddingBottom: 120 }}>
          <div className="split" style={{ marginBottom: 48 }}>
            <SplitText className="h-lg" text={'Equipos de\ntrabajo'} />
            <p className="lead reveal" data-from="right">Cada miembro elige un equipo al ingresar. Los equipos trabajan con proyectos, entregables y mentores durante el semestre.</p>
          </div>
          <Teams />
        </div>
      </section>

      <section className="section wrap" id="directiva">
        <div className="split" style={{ marginBottom: 56 }}>
          <SplitText className="h-lg" text={'Directiva\n2026'} />
          <div className="reveal" data-from="right">
            <p className="lead">Una directiva electa que lidera la estrategia, las relaciones con la industria, la formación y la comunicación del club.</p>
            <Link to="/directorio" className="btn btn--blue">Ver directorio completo</Link>
          </div>
        </div>
        <BoardGrid members={members.filter(isBoard)} />
      </section>

      <section className="section section--navy" id="historia">
        <div className="wrap">
          <div className="split" style={{ marginBottom: 56 }}>
            <SplitText className="h-lg" text={'Nuestra\nhistoria'} />
            <p className="lead reveal" data-from="right">Los momentos que han marcado el primer año del club.</p>
          </div>
          <Milestones />
        </div>
      </section>

      <section className="section section--gray" id="partners">
        <div className="wrap">
          <div className="split" style={{ marginBottom: 56 }}>
            <SplitText className="h-lg" text={'Nuestros\ncolaboradores'} />
            <p className="lead reveal" data-from="right">Instituciones y empresas que respaldan la formación financiera del club y la proyección profesional de sus miembros.</p>
          </div>
          <Partners />
        </div>
      </section>

      <section className="section" id="experiencias" style={{ paddingBottom: 96 }}>
        <div className="wrap split">
          <SplitText className="h-lg" text={'Nuestras\nexperiencias'} />
          <p className="lead reveal" data-from="right">Charlas, visitas y networking con las principales firmas de la industria financiera.</p>
        </div>
        <Gallery />
        <div className="wrap" style={{ marginTop: 96 }}>
          <Parallax className="photo" image="/images/galeria/bloomberg-terminal.jpg" alt="Miembros del club en la sala de terminales de Bloomberg en Santiago" from="center" speed={0.1} />
        </div>
      </section>

      <section className="section section--gray">
        <div className="wrap split">
          <SplitText className="h-lg" text={'Preguntas\nfrecuentes'} />
          <Faq />
        </div>
      </section>

      <JoinCta />
    </>
  )
}
