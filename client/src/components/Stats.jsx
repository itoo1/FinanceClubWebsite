const directions = ['left', 'tilt', 'right', 'zoom']

export default function Stats({ items }) {
  return (
    <div className={`stats stats--${items.length}`} data-stagger="180">
      {items.map((s, i) => (
        <div className="stat reveal" data-from={directions[i % directions.length]} key={i}>
          <h3>{s.value}</h3>
          <p>{s.text}</p>
          {s.note && <small>{s.note}</small>}
        </div>
      ))}
    </div>
  )
}
