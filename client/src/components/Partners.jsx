import { Link } from 'react-router-dom'
import { PARTNERS } from '../content'

// Colaboradores en lista editorial (estilo Citadel): logo, nombre, descripción y tipo de relación
export default function Partners() {
  return (
    <div className="pt-wrap">
      <ul className="pt-list" data-stagger="90">
        {PARTNERS.map((p) => (
          <li className="reveal" data-from="up" key={p.name}>
            <div className="pt-row">
              <div className="pt-logo">
                {p.logo ? <img src={p.logo} alt={p.name} className={p.logoClass} loading="lazy" /> : <span>{p.name}</span>}
              </div>
              <div className="pt-name">
                <h3>{p.name}</h3>
                <span>{p.cat}</span>
              </div>
              <p className="pt-desc">{p.desc}</p>
              <span className="pt-tag">{p.tag}</span>
            </div>
          </li>
        ))}
      </ul>
      <Link to="/contacto#empresas" className="pt-cta reveal" data-from="up">
        <span className="pt-cta-q">¿Tu empresa quiere colaborar con el club?</span>
        <span className="pt-cta-a">Conversemos <span aria-hidden="true">→</span></span>
      </Link>
    </div>
  )
}
