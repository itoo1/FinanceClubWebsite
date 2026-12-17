import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="wrap page-hero--plain" style={{ minHeight: '60vh' }}>
      <div className="eyebrow">Error 404</div>
      <h1 className="h-xl navy">Página no encontrada</h1>
      <p className="lead" style={{ margin: '24px 0' }}>La página que buscas no existe o fue movida.</p>
      <Link to="/" className="btn btn--blue">Volver al inicio</Link>
    </section>
  )
}
