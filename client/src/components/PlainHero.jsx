import SplitText from './SplitText'

// Encabezado simple para páginas interiores sin imagen
export default function PlainHero({ eyebrow, title, children }) {
  return (
    <section className="wrap page-hero--plain">
      <div className="eyebrow">{eyebrow}</div>
      <SplitText as="h1" className="h-xl navy auto" text={title} />
      {children && <p className="lead reveal" data-from="up">{children}</p>}
    </section>
  )
}
