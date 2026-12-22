import { Link } from 'react-router-dom'
import ContactForm from '../components/ContactForm'
import Faq from '../components/Faq'
import PlainHero from '../components/PlainHero'
import SplitText from '../components/SplitText'
import { BENEFITS, EMAIL, SOCIAL } from '../content'

const STEPS = [
  { n: '01', t: 'Postula', b: 'Completa el formulario con tus datos y el equipo que te interesa.' },
  { n: '02', t: 'Conversación', b: 'Te contactamos para una breve entrevista con la directiva.' },
  { n: '03', t: 'Bienvenida', b: 'Si quedas seleccionado, te integras a tu equipo y a las reuniones mensuales del club.' },
]

const INQUIRIES = [
  { t: 'Alianzas y patrocinios', subject: 'Alianza con Finance Club UdeC' },
  { t: 'Charlas y visitas', subject: 'Charla o visita con Finance Club UdeC' },
  { t: 'Reclutamiento y prácticas', subject: 'Reclutamiento: Finance Club UdeC' },
]

export default function Contacto() {
  return (
    <>
      <PlainHero eyebrow="Contacto" title="Únete al club">
        Somos el club de finanzas de la Universidad de Concepción. Abiertos a todos los estudiantes interesados en mercados, análisis cuantitativo y tecnología financiera.
      </PlainHero>
      <p className="wrap empresas-hint reveal" data-from="up">¿Eres de una empresa? <Link to="/contacto#empresas">Colabora con el club →</Link></p>

      <section className="wrap contact" style={{ paddingBottom: 112 }}>
        <div className="reveal" data-from="left">
          <dl className="info-list">
            <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
            <div><dt>Sesiones</dt><dd>Miércoles · 12:00 h · Lab. Finanzas</dd></div>
            <div><dt>Sede</dt><dd>FACEA · Facultad de Cs. Económicas y Administrativas · Lab. Finanzas · UdeC</dd></div>
            <div>
              <dt>Redes</dt>
              <dd>
                <a href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                {' · '}
                <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
              </dd>
            </div>
          </dl>
          <h2 className="group-title">¿Por qué unirte?</h2>
          <ul className="benefits">
            {BENEFITS.map((b) => <li key={b}>{b}</li>)}
          </ul>
        </div>
        <ContactForm />
      </section>

      <section className="wrap process">
        <div className="process-head">
          <div className="eyebrow reveal" data-from="up">Proceso</div>
          <SplitText className="h-lg" text={'Cómo\npostular'} />
        </div>
        <ol className="process-steps" data-stagger="140">
          {STEPS.map((s) => (
            <li className="reveal" data-from="up" key={s.n}>
              <span className="process-num">{s.n}</span>
              <h3>{s.t}</h3>
              <p>{s.b}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section section--gray empresas" id="empresas">
        <div className="wrap empresas-grid">
          <div>
            <div className="eyebrow reveal" data-from="up">Empresas</div>
            <SplitText className="h-lg" text={'¿Eres de una empresa?\nColaboremos'} />
          </div>
          <div className="reveal" data-from="right">
            <p className="empresas-lead">
              Charlas, visitas a oficinas, mentorías, desafíos de caso o procesos de reclutamiento. Si tu empresa quiere
              acercarse a los estudiantes de finanzas de la Universidad de Concepción, escríbenos.
            </p>
            <ul className="inquiries">
              {INQUIRIES.map((q) => (
                <li key={q.t}>
                  <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(q.subject)}`}>
                    <span className="inq-title">{q.t}</span>
                    <span className="inq-mail">{EMAIL}</span>
                    <span className="inq-arrow" aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <h2 className="h-lg navy">Preguntas frecuentes</h2>
          <Faq />
        </div>
      </section>
    </>
  )
}
