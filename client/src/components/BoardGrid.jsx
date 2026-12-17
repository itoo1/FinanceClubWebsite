export default function BoardGrid({ members }) {
  return (
    <div className="board" data-stagger="120">
      {members.map((m, i) => (
        <article className="board-card reveal" data-from={['left', 'tilt', 'right'][i % 3]} key={m.id}>
          <div className="card-img mask" data-from="up">
            {m.photo ? (
              <img src={m.photo} alt={m.name} className="fill" loading="lazy" />
            ) : (
              <span className="avatar" style={{ width: '100%', height: '100%', borderRadius: 0, fontSize: 40 }}>{m.avatar}</span>
            )}
          </div>
          <h3>{m.name}</h3>
          <div className="role">{m.role}</div>
          <div className="event-meta" style={{ marginBottom: 10 }}>{m.career} · {m.year} · {m.area}</div>
          {m.bio && <p>{m.bio}</p>}
          {m.linkedin && <a className="link-underline board-link" href={m.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn →</a>}
        </article>
      ))}
    </div>
  )
}
