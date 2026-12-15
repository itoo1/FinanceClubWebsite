// Motor de FC Lab corriendo en un Web Worker: la simulación y las estrategias
// trabajan fuera del hilo principal, así la página sigue fluida.
// Mensajes entrantes:  { type: 'start', anchors } · { type: 'bars', id, sym } · { type: 'stop' }
// Mensajes salientes:  { event: 'snapshot' | 'tick' | 'bar' | 'signal' | 'trade' | 'bars', data, id? }
import { Engine } from './engine'

let engine = null

self.onmessage = (e) => {
  const m = e.data || {}
  if (m.type === 'start') {
    if (engine) return
    engine = Engine.create(m.anchors || {})
    self.postMessage({ event: 'snapshot', data: engine.snapshot() })
    engine.subscribe((event, data) => self.postMessage({ event, data }))
  } else if (m.type === 'bars') {
    self.postMessage({ event: 'bars', id: m.id, data: engine ? engine.bars(m.sym) : null })
  } else if (m.type === 'stop') {
    if (engine) engine.stop()
    engine = null
    self.close()
  }
}
