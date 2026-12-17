import ContactForm from '../components/ContactForm'
import Faq from '../components/Faq'
import PlainHero from '../components/PlainHero'
import { BENEFITS, EMAIL, SOCIAL } from '../content'

const STEPS = [
  { n: '01', t: 'Postula', b: 'Completa el formulario con tus datos y el equipo que te interesa.' },
  { n: '02', t: 'Conversación', b: 'Te contactamos para una breve entrevista con la directiva.' },
  { n: '03', t: 'Bienvenida', b: 'Te integras a tu equipo y a las sesiones semanales del club.' },
]

export default function Contacto() {
  return (
    <>
      <PlainHero eyebrow="Contacto" title="Únete al club">
        Somos el club de finanzas de la Universidad de Concepción. Abiertos a todos los estudiantes interesados en mercados, análisis cuantitativo y tecnología financiera.
      </PlainHero>

      <section className="wrap steps" data-stagger="140">
        {STEPS.map((s) => (
          <div className="step reveal" data-from="up" key={s.n}>
            <small>{s.n}</small>
            <h3>{s.t}</h3>
            <p>{s.b}</p>
          </div>
        ))}
      </section>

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

      <section className="section section--gray">
        <div className="wrap split">
          <h2 className="h-lg navy">Preguntas frecuentes</h2>
          <Faq />
        </div>
      </section>
    </>
  )
}
