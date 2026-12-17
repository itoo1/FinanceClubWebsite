import { Link } from 'react-router-dom'
import { BRAND_FULL } from '../content'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo${light ? ' logo--light' : ''}`} aria-label={`${BRAND_FULL}, inicio`}>
      <img src={light ? '/images/logo-fc.png' : '/images/logo-fc-dark.png'} alt="" width={35} height={40} />
      <span>Finance <em>Club</em></span>
    </Link>
  )
}
