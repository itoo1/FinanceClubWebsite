import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo'
import { CloseIcon, MenuIcon, SearchIcon } from './Icons'
import { NAV } from '../content'
import { useEvents, useMembers, useNews, useResearch } from '../hooks/useData'

export default function Header() {
  const { pathname } = useLocation()
  const [active, setActive] = useState(null)
  const [drawer, setDrawer] = useState(false)
  const [search, setSearch] = useState(false)
  const [query, setQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const closeTimer = useRef()
  const lastY = useRef(0)
  const skipNextScroll = useRef(false)

  const { members } = useMembers()
  const { events } = useEvents()
  const { reports } = useResearch()
  const { news } = useNews()

  const searchIndex = useMemo(() => [
    ...NAV.flatMap((n) => [{ label: n.label, href: n.href }, ...n.children]),
    { label: 'Contacto · Únete al club', href: '/contacto' },
    ...(reports || []).map((r) => ({ label: `Research: ${r.title}`, href: `/research?area=${encodeURIComponent(r.area)}` })),
    ...(news || []).map((n) => ({ label: `Noticia: ${n.title}`, href: '/noticias' })),
    ...(events || []).map((e) => ({ label: `Evento: ${e.name}`, href: '/eventos' })),
    ...(members || []).map((m) => ({ label: `${m.name} · ${m.role}`, href: '/directorio' })),
  ], [members, events, reports, news])

  useEffect(() => {
    // Se esconde al bajar y reaparece al subir
    lastY.current = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 10)
      if (skipNextScroll.current || document.body.style.position === 'fixed') {
        skipNextScroll.current = false
        lastY.current = y
        return
      }
      if (Math.abs(y - lastY.current) > 6) {
        setHidden(y > lastY.current && y > 160)
        lastY.current = y
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Cierra todo al cambiar de página
  useEffect(() => { setActive(null); setDrawer(false); setSearch(false); setQuery('') }, [pathname])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { setActive(null); setSearch(false); setDrawer(false) }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setActive(null); setSearch(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Bloquea el scroll con el menú móvil abierto (también en iOS Safari)
  useEffect(() => {
    if (!drawer) return
    const y = window.scrollY
    const b = document.body.style
    Object.assign(b, { position: 'fixed', top: `-${y}px`, left: '0', right: '0', width: '100%' })
    return () => {
      b.position = b.top = b.left = b.right = b.width = ''
      skipNextScroll.current = true
      window.scrollTo({ top: y, behavior: 'instant' })
    }
  }, [drawer])

  const open = (i) => { clearTimeout(closeTimer.current); setSearch(false); setActive(i) }
  const scheduleClose = () => { closeTimer.current = setTimeout(() => setActive(null), 150) }

  const term = query.trim().toLowerCase()
  const results = term ? searchIndex.filter((r) => r.label.toLowerCase().includes(term)).slice(0, 8) : []
  const current = active !== null ? NAV[active] : null

  return (
    <header
      className={`site-header${scrolled || active !== null ? ' scrolled' : ''}${
        hidden && active === null && !search && !drawer ? ' hidden' : ''
      }${drawer ? ' menu-open' : ''}`}
    >
      <div className="wrap nav" onMouseLeave={scheduleClose}>
        <Logo light />

        <ul className="nav-links">
          {NAV.map((item, i) => (
            <li key={item.href} onMouseEnter={() => open(i)}>
              <Link
                to={item.href}
                className="link-underline"
                aria-expanded={active === i}
                aria-current={pathname.startsWith(item.href) ? 'page' : undefined}
                onFocus={() => open(i)}
                onClick={() => setActive(null)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="nav-right">
          <button className="icon-btn" aria-label="Buscar" onClick={() => { setActive(null); setSearch((s) => !s) }}>
            {search ? <CloseIcon /> : <SearchIcon />}
          </button>
          <Link to="/contacto" className="hide-m btn-join">Únete al club</Link>
          <button className="icon-btn menu-btn" aria-label="Menú" aria-expanded={drawer} onClick={() => setDrawer((d) => !d)}>
            {drawer ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        <div className={`mega${current ? ' open' : ''}`} onMouseEnter={() => clearTimeout(closeTimer.current)} aria-hidden={!current}>
          {current && (
            <div className="mega-inner">
              <div className="mega-left">
                <h2>{current.label}</h2>
                <Link to={current.href} className="btn btn--blue" onClick={() => setActive(null)}>Saber más</Link>
              </div>
              <div className="mega-right">
                <button className="icon-btn mega-close" aria-label="Cerrar menú" onClick={() => setActive(null)}>
                  <CloseIcon />
                </button>
                <ul>
                  {current.children.map((c) => (
                    <li key={c.href}>
                      <Link to={c.href} className="link-underline" onClick={() => setActive(null)}>{c.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {search && (
          <div className="search">
            <div className="wrap">
              <input autoFocus placeholder="Buscar en el sitio" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar en el sitio" />
              {results.length > 0 && (
                <ul>
                  {results.map((r) => (
                    <li key={r.href + r.label}>
                      <Link to={r.href} className="link-underline" onClick={() => setSearch(false)}>{r.label}</Link>
                    </li>
                  ))}
                </ul>
              )}
              {term && results.length === 0 && <ul><li>No hay resultados para “{query}”.</li></ul>}
              {!term && <ul><li className="muted-hint">Prueba con “Bloomberg”, “torneo”, “macro” o el nombre de un miembro · ⌘K</li></ul>}
            </div>
          </div>
        )}
      </div>

      <div className={`mega-backdrop${current || search ? ' open' : ''}`} onClick={() => { setActive(null); setSearch(false) }} />

      {drawer && (
        <nav className="drawer" aria-label="Menú móvil">
          {NAV.map((item) => (
            <details key={item.href}>
              <summary>
                <span>{item.label}</span>
                <span aria-hidden="true">+</span>
              </summary>
              <ul>
                <li><Link to={item.href} onClick={() => setDrawer(false)}>Ver todo</Link></li>
                {item.children.map((c) => (
                  <li key={c.href}><Link to={c.href} onClick={() => setDrawer(false)}>{c.label}</Link></li>
                ))}
              </ul>
            </details>
          ))}
          <p style={{ marginTop: 32 }}>
            <Link to="/contacto" className="btn btn--blue" onClick={() => setDrawer(false)}>Únete al club →</Link>
          </p>
        </nav>
      )}
    </header>
  )
}
