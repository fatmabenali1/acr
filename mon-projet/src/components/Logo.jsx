import { Link, useLocation } from 'react-router-dom'
import { handleHomeClick } from '../utils/homeNavigation.js'

function Logo({ className = '', onClick }) {
  const { pathname } = useLocation()

  return (
    <Link
      className={`brand ${className}`.trim()}
      to="/"
      aria-label="ACR CAR RENTAL home"
      onClick={(event) => {
        onClick?.()
        handleHomeClick(event, pathname)
      }}
    >
      <span className="brand-mark" aria-hidden="true">A</span>
      <span>ACR <b>CAR RENTAL</b></span>
    </Link>
  )
}

export default Logo
