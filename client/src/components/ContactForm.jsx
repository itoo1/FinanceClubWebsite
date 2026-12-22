import { useEffect, useRef, useState } from 'react'
import { FORMSPREE_URL } from '../content'

export default function ContactForm() {
  const [status, setStatus] = useState('idle')
  const message = useRef(null)

  // Si llega desde un evento o un informe, se prellena el mensaje
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const evento = p.get('evento')
    const informe = p.get('informe')
    if (message.current && !message.current.value) {
      if (evento) message.current.value = `Me interesa participar en: ${evento}`
      else if (informe) message.current.value = `Me gustaría recibir el informe: ${informe}`
    }
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')
    try {
      const res = await fetch(FORMSPREE_URL, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
      if (!res.ok) throw new Error()
      setStatus('done')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="form reveal" data-from="right" onSubmit={onSubmit}>
      <h2>Formulario de inscripción</h2>
      <div className="field">
        <label htmlFor="nombre">Nombre completo</label>
        <input id="nombre" name="nombre" required placeholder="Ej. María Fernanda García López" autoComplete="name" />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="email">Correo electrónico</label>
          <input id="email" name="email" type="email" required placeholder="usuario@udec.cl" autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="carrera">Carrera / Año</label>
          <input id="carrera" name="carrera" placeholder="Ej. Ingeniería Comercial, 3.º" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="equipo">Equipo de interés</label>
        <select id="equipo" name="equipo" defaultValue="">
          <option value="" disabled>Elige un equipo</option>
          <option>Quantitative</option>
          <option>Valuation</option>
          <option>Trading</option>
          <option>Research</option>
          <option>Aún no lo sé</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="mensaje">Mensaje</label>
        <textarea id="mensaje" name="mensaje" rows={5} required placeholder="¿Por qué te gustaría unirte al club?" ref={message} />
      </div>
      <button type="submit" className="btn btn--blue" disabled={status === 'sending'}>
        {status === 'sending' ? 'Enviando…' : 'Enviar mensaje →'}
      </button>
      {status === 'done' && <p className="form-status ok" role="status">Mensaje enviado. Te contactaremos pronto.</p>}
      {status === 'error' && <p className="form-status err" role="alert">No se pudo enviar. Intenta de nuevo o escríbenos por correo.</p>}
      <small>Al enviar este formulario aceptas que tus datos sean usados únicamente para contactarte sobre las actividades del club. No los compartimos con terceros.</small>
    </form>
  )
}
