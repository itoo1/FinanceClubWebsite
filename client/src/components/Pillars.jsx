import { PILLARS } from '../content'

const from = ['left', 'tilt', 'zoom', 'right']

export default function Pillars() {
  return (
    <div className="pillars" data-stagger="140">
      {PILLARS.map((p, i) => (
        <div className="pillar reveal" data-from={from[i]} key={p.num}>
          <small>{p.num} / {p.area}</small>
          <h3>{p.title}</h3>
          <p>{p.body}</p>
        </div>
      ))}
    </div>
  )
}
