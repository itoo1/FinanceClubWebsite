import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import Header from './components/Header'
import Footer from './components/Footer'
import Motion from './components/Motion'
import Home from './pages/Home'
import Club from './pages/Club'
import Noticias from './pages/Noticias'
import Directorio from './pages/Directorio'
import Mercados from './pages/Mercados'
import Eventos from './pages/Eventos'
import Research from './pages/Research'
import Contacto from './pages/Contacto'
import Privacidad from './pages/Privacidad'
import NotFound from './pages/NotFound'

const TITLES = {
  '/': 'Finance Club | Club de Finanzas UdeC · Universidad de Concepción',
  '/club': 'El Club | Finance Club UdeC',
  '/noticias': 'Noticias | Finance Club UdeC',
  '/mercados': 'Mercados · FC Lab | Finance Club UdeC',
  '/research': 'Research | Finance Club UdeC',
  '/eventos': 'Eventos | Finance Club UdeC',
  '/directorio': 'Directorio | Finance Club UdeC',
  '/contacto': 'Únete al club | Finance Club UdeC',
  '/privacidad': 'Privacidad y términos | Finance Club UdeC',
}

// Sube al inicio al cambiar de página, o baja al ancla (#seccion) si la hay
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    document.title = TITLES[pathname] || 'Página no encontrada | Finance Club UdeC'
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
            <Route path="/noticias" element={<Noticias />} />
            <Route path="/mercados" element={<Mercados />} />
            <Route path="/research" element={<Research />} />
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
