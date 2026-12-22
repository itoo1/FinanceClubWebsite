import { img } from '../content'

// Imagen que se descubre como cortina y se desplaza con el scroll.
export default function Parallax({ image, alt = '', className = '', from = 'up', speed = 0.1, width = 1800 }) {
  return (
    <div className={`${className} mask`} data-from={from}>
      <div className="parallax-inner" data-parallax={speed}>
        <img src={img(image, width)} alt={alt} className="fill" loading="lazy" />
      </div>
    </div>
  )
}
