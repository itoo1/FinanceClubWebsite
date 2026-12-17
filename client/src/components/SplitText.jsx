import { Fragment } from 'react'

// Divide el texto en palabras para animarlas una a una. "\n" fuerza salto de línea.
export default function SplitText({ text, as: Tag = 'h2', className = '', delay = 0 }) {
  let i = 0
  const lines = text.split('\n')
  return (
    <Tag className={`split-text ${className}`} style={{ '--d': `${delay}ms` }} aria-label={text.replace(/\n/g, ' ')}>
      {lines.map((line, li) => (
        <span key={li} aria-hidden="true">
          {line.split(' ').map((word, wi) => (
            <Fragment key={wi}>
              <span className="w">
                <span style={{ '--i': i++ }}>{word}</span>
              </span>{' '}
            </Fragment>
          ))}
          {li < lines.length - 1 && <br />}
        </span>
      ))}
    </Tag>
  )
}
