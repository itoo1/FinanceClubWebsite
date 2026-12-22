import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import Header from './components/Header'
import Footer from './components/Footer'
import Motion from './components/Motion'
import Home from './pages/Home'
import Club from './pages/Club'
import Directorio from './pages/Directorio'
import Mercados from './pages/Mercados'
import Eventos from './pages/Eventos'
import Reports from './pages/Reports'
import Contacto from './pages/Contacto'
import Privacidad from './pages/Privacidad'
import NotFound from './pages/NotFound'
import { SEO, SITE_URL } from './seo'

// Cambia título, descripción y canónica al navegar, igual que el HTML de cada ruta
function setHead(pathname) {
  const page = SEO[pathname]
  document.title = page?.title || 'Página no encontrada | Finance Club UdeC'
  if (!page) return
  document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${SITE_URL}${pathname}`)
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', `${SITE_URL}${pathname}`)
}


// Sube al inicio al cambiar de página, o baja al ancla (#seccion) si la hay
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    setHead(pathname)
    if (hash) {
      const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 120)
      return () => clearTimeout(t)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  const location = useLocation()
  return (
    <>
      <a href="#contenido" className="skip">Saltar al contenido</a>
      <ScrollManager />
      <Header />
      <main id="contenido">
        <div className="page-enter" key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/club" element={<Club />} />
            <Route path="/noticias" element={<Navigate to="/" replace />} />
            <Route path="/mercados" element={<Mercados />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/research" element={<Navigate to="/reports" replace />} />
            <Route path="/eventos" element={<Eventos />} />
            <Route path="/directorio" element={<Directorio />} />
            <Route path="/contacto" element={<Contacto />} />
            <Route path="/privacidad" element={<Privacidad />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
      <Footer />
      <Motion />
      <Analytics />
    </>
  )
}
