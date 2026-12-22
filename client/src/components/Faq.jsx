import { FAQ } from '../content'

export default function Faq() {
  return (
    <div className="faq" data-stagger="80">
      {FAQ.map((f) => (
        <details className="reveal" data-from="up" key={f.q}>
          <summary>
            <span>{f.q}</span>
            <span className="faq-icon" aria-hidden="true">+</span>
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  )
}
