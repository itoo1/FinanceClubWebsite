import { Link } from 'react-router-dom'

// Filas de noticias (lista compacta)
export default function NewsList({ items }) {
  return (
    <div data-stagger="100">
      {items.map((n, i) => (
        <Link to={`/noticias#n-${n.id}`} className="article-row reveal" data-from={i % 2 ? 'right' : 'left'} key={n.id}>
          <div>
            <div className="meta"><span>{n.tag}</span><span>{n.time}</span><span>{n.readTime} de lectura</span></div>
            <h3>{n.title}</h3>
          </div>
          <span className="arrow" aria-hidden="true">→</span>
        </Link>
      ))}
    </div>
  )
}
