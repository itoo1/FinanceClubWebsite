import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Motor de movimiento del sitio:
// - .reveal / .mask / .split-text / .draw-line se animan al entrar en pantalla (data-from elige la dirección)
// - [data-stagger] reparte retrasos entre sus hijos animables
// - [data-parallax="0.15"] desplaza el elemento según el scroll
// - barra de progreso y brillo que sigue al cursor en los bloques oscuros
// Observa también el contenido que llega después (datos de la API).
const ANIMATED = '.reveal, .mask, .split-text, .draw-line'

export default function Motion() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Las .mask empiezan recortadas (clip-path) y el observer no las "ve":
    // se observa su contenedor y al entrar se activa la máscara.
    const targets = new Map()
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return
        targets.get(e.target)?.forEach((el) => el.classList.add('in'))
        targets.delete(e.target)
        io.unobserve(e.target)
      }),
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    )
    const watch = (el) => {
      const t = el.classList.contains('mask') && el.parentElement ? el.parentElement : el
      if (!targets.has(t)) { targets.set(t, []); io.observe(t) }
      targets.get(t).push(el)
    }

    const seen = new WeakSet()
    const scan = () => {
      document.querySelectorAll('[data-stagger]').forEach((group) => {
        const step = Number(group.dataset.stagger) || 120
        group.querySelectorAll(ANIMATED).forEach((el, i) => {
          if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${Math.min(i, 8) * step}ms`)
        })
      })
      document.querySelectorAll(ANIMATED).forEach((el) => {
        if (!el.classList.contains('in') && !seen.has(el)) { seen.add(el); watch(el) }
      })
    }
    scan()

    // Parallax + barra de progreso en un solo bucle
    const bar = document.querySelector('.progress')
    let items = []
    const collect = () => {
      items = [...document.querySelectorAll('[data-parallax]')].map((el) => ({ el, speed: Number(el.dataset.parallax) }))
    }
    collect()
    let ticking = false
    const update = () => {
      ticking = false
      const vh = window.innerHeight
      const max = document.documentElement.scrollHeight - vh
      if (bar) bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`
      if (reduced) return
      for (const { el, speed } of items) {
        const box = (el.parentElement ?? el).getBoundingClientRect()
        if (box.bottom < -200 || box.top > vh + 200) continue
        const offset = (box.top + box.height / 2 - vh / 2) * -speed
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`
      }
    }
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update) }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    // Brillo que sigue al cursor
    const onMove = (e) => {
      const el = e.target.closest?.('.dark')
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    document.addEventListener('mousemove', onMove)

    // Contenido que aparece más tarde (API, videos, filtros)
    let pending = 0
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(pending)
      pending = requestAnimationFrame(() => { scan(); collect(); update() })
    })
    const main = document.getElementById('contenido')
    if (main) mo.observe(main, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
      cancelAnimationFrame(pending)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      document.removeEventListener('mousemove', onMove)
    }
  }, [pathname, search])

  return <div className="progress" aria-hidden="true" />
}
