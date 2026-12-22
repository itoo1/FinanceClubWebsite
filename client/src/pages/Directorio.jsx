import { useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import BoardGrid from '../components/BoardGrid'
import PlainHero from '../components/PlainHero'
import { isBoard, MEMBER_AREAS } from '../content'
import { useMembers } from '../hooks/useData'

export default function Directorio() {
  const { members, loading } = useMembers()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const area = params.get('area') || 'Todos'
  const setArea = (a) => setParams(a === 'Todos' ? {} : { area: a }, { preventScrollReset: true })

  const term = q.trim().toLowerCase()
  const match = members.filter(
    (m) => (!term || [m.name, m.role, m.area, m.career].some((v) => v?.toLowerCase().includes(term))) &&
      (area === 'Todos' || m.area === area)
  )
  const board = match.filter(isBoard)
  const rest = match.filter((m) => !isBoard(m))

  return (
    <>
      <PlainHero eyebrow="Equipo" title="Directorio del club">
        {members.length ? `${members.length} miembros activos este semestre: una directiva de ${members.filter(isBoard).length} personas y cuatro equipos de análisis.` : 'Directiva y miembros del Finance Club UdeC.'}
      </PlainHero>
      <section className="wrap" style={{ paddingBottom: 112 }}>
        <div className="filters">
          <input className="search-input" type="search" placeholder="Buscar miembro, cargo o área…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar miembro" />
          <div className="tabs" role="group" aria-label="Filtrar por área">
            {MEMBER_AREAS.map((a) => (
              <button key={a} className="tab" aria-pressed={area === a} onClick={() => setArea(a)}>{a}</button>
            ))}
          </div>
        </div>

        {board.length > 0 && (
          <section id="directiva" style={{ marginBottom: 96 }}>
            <h2 className="group-title">Directiva</h2>
            <BoardGrid members={board} />
          </section>
        )}

        {rest.length > 0 && (
          <section id="miembros">
            <h2 className="group-title">Miembros</h2>
            <div className="member-list" data-stagger="50">
              {rest.map((m, i) => (
                <div className="member-row reveal" data-from={i % 2 ? 'right' : 'left'} key={m.id}>
                  <span className="avatar" aria-hidden="true">{m.avatar}</span>
                  <div>
                    <b>{m.name}</b>
                    <span>{m.career} · {m.year} · {m.area}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {!loading && match.length === 0 && (
          <div className="empty">
            <p style={{ marginBottom: 16 }}>No se encontraron miembros con estos filtros.</p>
            <button className="btn btn--blue" onClick={() => { setQ(''); setArea('Todos') }}>Limpiar filtros</button>
          </div>
        )}
      </section>
    </>
  )
}
