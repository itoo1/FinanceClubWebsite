import { Link } from 'react-router-dom'
import Logo from './Logo'
import { EMAIL, NAV, SOCIAL } from '../content'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <Logo light />
            <p>El club de finanzas de la Universidad de Concepción. Finanzas cuantitativas, investigación de mercados y estrategias de inversión.</p>
            <a href={`mailto:${EMAIL}`} className="link-underline">{EMAIL}</a>
          </div>
          <div className="foot-cols">
            {NAV.map((item) => (
              <ul key={item.href}>
                <li><Link to={item.href} className="link-underline">{item.label}</Link></li>
                {item.children.slice(0, 5).map((c) => (
                  <li key={c.href}><Link to={c.href} className="link-underline">{c.label}</Link></li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <div className="foot-bottom">
          <div className="legal">
            <Link to="/privacidad">Privacidad y términos</Link>
            <Link to="/contacto">Contacto</Link>
            <Link to="/contacto#empresas">Empresas</Link>
          </div>
          <div className="copy">© {new Date().getFullYear()} Finance Club UdeC · FACEA · Universidad de Concepción</div>
          <div className="social">
            <a href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">in</a>
            <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">ig</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
