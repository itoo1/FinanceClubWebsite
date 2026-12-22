import { fmtPrice } from '../content'
import { useMarket } from '../hooks/useData'

// Cinta de cotizaciones en movimiento continuo (se pausa al pasar el mouse).
export default function Ticker() {
  const { quotes, live } = useMarket()
  const list = [...quotes, ...quotes]
  return (
    <div className="ticker" aria-label="Cotizaciones de mercado">
      <span className={`ticker-label${live ? ' live' : ''}`}>{live ? 'En vivo' : 'Referencial'}</span>
      <div className="ticker-scroll">
        <div className="ticker-track" style={{ animationDuration: `${list.length * 3}s` }}>
          {list.map((q, i) => (
            <span className="ticker-item" key={i} aria-hidden={i >= quotes.length}>
              <b>{q.sym}</b>
              <span>{fmtPrice(q.price, q.sym)}</span>
              <span className={q.chg >= 0 ? 'up' : 'down'}>
                {q.chg >= 0 ? '▲' : '▼'} {Math.abs(q.chg).toFixed(2)}%
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
