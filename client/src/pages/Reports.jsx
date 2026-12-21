import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import PlainHero from '../components/PlainHero'
import { EMAIL, REPORT_AREAS, reportArea } from '../content'
import { useResearch } from '../hooks/useData'

export default function Reports() {
  const { reports, loading } = useResearch()
  const [params, setParams] = useSearchParams()
  const area = params.get('area') || 'Todos'
  const all = (reports || []).map((r) => ({ ...r, area: reportArea(r.area) }))
  const count = (a) => (a === 'Todos' ? all.length : all.filter((r) => r.area === a).length)
  const list = area === 'Todos' ? all : all.filter((r) => r.area === area)
  const [selected, setSelected] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!selected) return
    const onKey = (e) => e.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected])

  return (
    <>
      <PlainHero eyebrow="Reports" title="Trabajos de los equipos">
        Informes de Research, valorizaciones, estrategias cuantitativas y análisis de Trading elaborados por los miembros del club.
      </PlainHero>

      <section className="wrap" style={{ paddingTop: 56, paddingBottom: 128 }}>
        <div className="ev-layout">
          <aside className="ev-side">
            <h2>Áreas</h2>
            <ul>
              {REPORT_AREAS.map((a) => (
                <li key={a}>
                  <button type="button" className={`ev-cat${area === a ? ' is-active' : ''}`} aria-pressed={area === a}
                    onClick={() => setParams(a === 'Todos' ? {} : { area: a }, { preventScrollReset: true })}>
                    <span>{a}</span>
                    <small>{count(a)}</small>
                  </button>
                </li>
              ))}
            </ul>
            <p className="rep-note">Los reports completos se comparten a pedido. Escríbenos a {EMAIL} y te enviamos el documento.</p>
          </aside>

          <div className="ev-main">
            <h2 className="ev-heading">{area === 'Todos' ? 'Últimos reports' : area}</h2>
            <div className="rep-list" data-stagger="110">
              {list.map((r) => (
                <div className="reveal" data-from="up" key={r.id}>
                  <button type="button" className="rep-row" onClick={() => { setCopied(false); setSelected(r) }}>
                    <span className="rep-meta">
                      <span className="rep-area">{r.area}</span>
                      <span>{r.date}</span>
                    </span>
                    <span className="rep-body">
                      <span className="rep-title">{r.title}</span>
                      <span className="rep-abstract">{r.abstract}</span>
                      <span className="rep-by">{r.author} · {r.pages} páginas</span>
                    </span>
                    <span className="rep-cta">Solicitar <span aria-hidden="true">→</span></span>
                  </button>
                </div>
              ))}
            </div>
            {!loading && list.length === 0 && <p className="empty">Aún no hay reports en esta área.</p>}
          </div>
        </div>
      </section>

      {selected && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={`Solicitar ${selected.title}`} onClick={() => setSelected(null)}>
          <div className="modal-card rep-modal" onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn" aria-label="Cerrar" onClick={() => setSelected(null)}><CloseIcon /></button>
            <span className="rep-area">{selected.area} · {selected.date}</span>
            <h2>{selected.title}</h2>
            <p>Los reports del club se comparten a pedido. Para solicitar este documento, contáctanos por correo indicando tu nombre y para qué lo necesitas.</p>
            <div className="rep-mailbox">
              <span className="rep-mailbox-label">Correo</span>
              <span className="rep-mailbox-addr">{EMAIL}</span>
              <button type="button" className="rep-copy" onClick={() => { navigator.clipboard?.writeText(EMAIL); setCopied(true) }}>
                {copied ? 'Copiado' : 'Copiar'}
              </button>
            </div>
            <div>
              <a className="btn btn--blue" href={`mailto:${EMAIL}?subject=${encodeURIComponent('Solicitud de report: ' + selected.title)}`}>Escribir correo →</a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
