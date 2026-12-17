import { useEffect, useRef, useState } from 'react'
import { img, videoSrc } from '../content'

// Imagen de fondo con video opcional en bucle: 1080p en pantallas grandes, 720p en móviles o con ahorro de datos.
export default function BgVideo({ video, poster, paused = false, light = false, parallax = 0.12 }) {
  const ref = useRef(null)
  const [src, setSrc] = useState()
  const [ready, setReady] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const big = window.innerWidth >= 1024 && !navigator.connection?.saveData
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    if (video) setSrc(videoSrc(video, big ? 1080 : 720))
  }, [video])

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (paused || reduced) { v.pause(); return }
    const play = () => v.play().catch(() => {})
    play()
    const onVisible = () => document.visibilityState === 'visible' && play()
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()))
    io.observe(v)
    document.addEventListener('visibilitychange', onVisible)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVisible) }
  }, [paused, reduced, src])

  return (
    <div className={`bg-video${light ? ' light' : ''}`}>
      <img src={img(poster, 1920)} alt="" data-parallax={parallax} />
      {src && (
        <video
          ref={ref}
          className={ready ? 'ready' : undefined}
          src={src}
          muted
          loop
          playsInline
          autoPlay={!reduced}
          preload="auto"
          onCanPlay={(e) => {
            setReady(true)
            if (!paused && !reduced) e.currentTarget.play().catch(() => {})
          }}
          data-parallax={parallax}
          aria-hidden="true"
        />
      )}
    </div>
  )
}
