import { Link } from 'react-router-dom'
import PlainHero from '../components/PlainHero'
import { PRIVACY } from '../content'

export default function Privacidad() {
  return (
    <>
      <PlainHero eyebrow="Legal" title="Política de privacidad y términos">Última actualización: junio 2026</PlainHero>
      <section className="wrap" style={{ paddingBottom: 112, paddingTop: 48 }}>
        <div className="legal-list" data-stagger="80">
          {PRIVACY.map((s) => (
            <div className="reveal" key={s.title}>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </div>
          ))}
          <Link to="/" className="btn btn--blue" style={{ justifySelf: 'start' }}>← Volver al inicio</Link>
        </div>
      </section>
    </>
  )
}
