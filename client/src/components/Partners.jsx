import { Link } from 'react-router-dom'
import { PARTNERS } from '../content'

export default function Partners() {
  return (
    <div className="partners" data-stagger="90">
      {PARTNERS.map((p, i) => (
        <div className="partner reveal" data-from={['left', 'tilt', 'right'][i % 3]} key={p.name}>
          <div className="partner-mark">{p.logo ? <img src={p.logo} alt={p.name} className={p.logoClass} /> : p.name}</div>
          <small>{p.cat}</small>
          {p.logo && <h3 className="navy" style={{ fontSize: 22 }}>{p.name}</h3>}
          <p>{p.desc}</p>
          <span className="tag">{p.tag}</span>
        </div>
      ))}
      <Link to="/contacto#empresas" className="partner partner--cta reveal" data-from="zoom">
        <div className="partner-mark">¿Tu empresa?</div>
        <small>Alianzas</small>
        <p>Charlas, visitas, mentorías o desafíos de caso. Conversemos sobre cómo colaborar con el club.</p>
        <span className="arrow" aria-hidden="true">→</span>
      </Link>
    </div>
  )
}
