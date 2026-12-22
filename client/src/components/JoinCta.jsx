import { Link } from 'react-router-dom'
import SplitText from './SplitText'
import { BENEFITS } from '../content'

export default function JoinCta() {
  return (
    <section className="cta">
      <div className="wrap split">
        <div>
          <SplitText className="h-lg" text={'Únete al\nFinance Club'} />
          <p className="lead reveal" data-from="left" style={{ marginTop: 24 }}>
            Abiertos a todos los estudiantes interesados en mercados, análisis cuantitativo y tecnología financiera.
          </p>
        </div>
        <div className="reveal" data-from="right">
          <ul className="benefits" style={{ marginBottom: 32 }}>
            {BENEFITS.map((b) => <li key={b} style={{ color: 'var(--white)' }}>{b}</li>)}
          </ul>
          <Link to="/contacto" className="btn btn--white">Postular al club →</Link>
        </div>
      </div>
    </section>
  )
}
