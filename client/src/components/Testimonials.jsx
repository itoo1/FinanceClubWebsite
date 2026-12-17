import { useEffect, useState } from 'react'
import { TESTIMONIALS } from '../content'

// Testimonios que rotan solos (se pueden elegir con los puntos)
export default function Testimonials() {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setI((n) => (n + 1) % TESTIMONIALS.length), 7000)
    return () => clearInterval(id)
  }, [])
  const t = TESTIMONIALS[i]
  return (
    <div className="testimonial reveal" data-from="blur">
      <blockquote key={i} className="testimonial-quote">“{t.quote}”</blockquote>
      <div className="testimonial-foot">
        <div key={`a${i}`} className="testimonial-author">
          <b>{t.name}</b>
          <span>{t.role}</span>
        </div>
        <div className="dots" role="tablist" aria-label="Testimonios">
          {TESTIMONIALS.map((_, n) => (
            <button key={n} role="tab" aria-selected={n === i} aria-label={`Testimonio ${n + 1}`} onClick={() => setI(n)} />
          ))}
        </div>
      </div>
    </div>
  )
}
