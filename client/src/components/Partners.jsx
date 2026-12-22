import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PARTNERS } from '../content'

// Colaboradores: cuadrícula en escritorio; en celular, carrusel deslizable con contador y flechas
export default function Partners() {
  const track = useRef(null)
  const [index, setIndex] = useState(0)
  const total = PARTNERS.length + 1

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => {
      const card = el.firstElementChild
      if (!card) return
      const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0)
      setIndex(Math.min(total - 1, Math.round(el.scrollLeft / step)))
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [total])

  const go = (dir) => {
    const el = track.current
    const card = el?.children[Math.max(0, Math.min(total - 1, index + dir))]
    if (card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' })
  }

  return (
    <div className="pg-wrap">
      <div className="pg" data-stagger="90" ref={track}>
        {PARTNERS.map((p) => (
          <article className="pg-card reveal" data-from="up" key={p.name}>
            <div className="pg-top">
              <span className="pg-cat">{p.cat}</span>
            </div>
            <div className="pg-logo-box">
              {p.logo ? <img src={p.logo} alt={p.name} className={`pg-logo ${p.logoClass || ''}`} loading="lazy" /> : <h3>{p.name}</h3>}
            </div>
            <span className="pg-tag">{p.tag}</span>
          </article>
        ))}
        <Link to="/contacto#empresas" className="pg-card pg-card--cta reveal" data-from="up">
          <div className="pg-top"><span className="pg-cat">Alianzas</span></div>
          <div className="pg-logo-box"><h3>¿Tu empresa?</h3></div>
          <span className="pg-tag">Conversemos <span aria-hidden="true">→</span></span>
        </Link>
      </div>
      <div className="pg-nav" aria-label="Navegar colaboradores">
        <span className="pg-count">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
        <span className="pg-bar"><span style={{ width: `${((index + 1) / total) * 100}%` }} /></span>
        <button type="button" className="pg-arrow" onClick={() => go(-1)} disabled={index === 0} aria-label="Anterior">←</button>
        <button type="button" className="pg-arrow" onClick={() => go(1)} disabled={index === total - 1} aria-label="Siguiente">→</button>
      </div>
    </div>
  )
}
