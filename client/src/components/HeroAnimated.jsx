import { useEffect, useRef, useState } from 'react'
import BgVideo from './BgVideo'
import SplitText from './SplitText'
import { PauseIcon, PlayIcon } from './Icons'

export default function HeroAnimated({ title, intro, eyebrow, video, poster, children }) {
  const [paused, setPaused] = useState(false)
  const media = useRef(null)
  const titleRef = useRef(null)

  // Al bajar: el bloque se encoge un poco y el título sube y se desvanece
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const p = Math.min(1, window.scrollY / (window.innerHeight * 0.9))
        if (media.current) media.current.style.transform = `scale(${1 - p * 0.06})`
        if (titleRef.current) {
          titleRef.current.style.transform = `translate3d(0, ${-p * 120}px, 0)`
          titleRef.current.style.opacity = String(1 - p * 1.2)
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section className="hero">
      <div className="hero-media" ref={media} style={{ transformOrigin: '50% 0' }}>
        <BgVideo video={video} poster={poster} paused={paused} parallax={0.18} />
        <div ref={titleRef} className="hero-title">
          {eyebrow && <div className="hero-eyebrow">{eyebrow}</div>}
          <SplitText as="h1" text={title} className="h-xl auto" delay={500} />
        </div>
        <button className="icon-btn pause" aria-label={paused ? 'Reproducir video' : 'Pausar video'} onClick={() => setPaused((p) => !p)}>
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
      </div>
      <div className="hero-intro reveal" data-from="up" style={{ '--d': '900ms' }}>
        <p>{intro}</p>
        {children}
      </div>
    </section>
  )
}
