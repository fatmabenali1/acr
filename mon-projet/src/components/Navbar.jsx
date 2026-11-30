import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { navLinks } from '../data/navLinks.js'
import Logo from './Logo.jsx'
import { handleHomeClick } from '../utils/homeNavigation.js'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('')
  const { pathname } = useLocation()
  const isLocationsRoute = pathname === '/locations' || pathname.startsWith('/locations/')
  const isFleetRoute = pathname.startsWith('/fleet')
  const isPaymentRoute = pathname === '/payment'

  useEffect(() => {
    const sections = navLinks
      .filter(({ href }) => href.startsWith('#') && href !== '#')
      .map(({ href }) => document.querySelector(href))
      .filter(Boolean)
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (current) setActive(`#${current.target.id}`)
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.15, 0.4] },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
    return () => document.body.classList.remove('menu-open')
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <nav className="navbar shell" aria-label="Main navigation">
        <Logo onClick={closeMenu} />
        <div id="primary-links" className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`}>
          {navLinks.map((link) => (
            link.href.startsWith('/') ? (
              <Link
                key={`${link.label}-${link.href}`}
                to={link.href}
                className={
                  (link.href === '/locations'
                    ? isLocationsRoute
                    : link.href === '/fleet'
                      ? isFleetRoute
                      : link.href === '/payment'
                        ? isPaymentRoute
                        : pathname === link.href)
                    ? `nav-active ${link.href === '/locations' || link.href === '/fleet' || link.href === '/payment' ? 'route-active' : 'faq-active'}`
                    : ''
                }
                aria-current={
                  (link.href === '/locations'
                    ? isLocationsRoute
                    : link.href === '/fleet'
                      ? isFleetRoute
                      : link.href === '/payment'
                        ? isPaymentRoute
                        : pathname === link.href)
                    ? 'page'
                    : undefined
                }
                onClick={(event) => {
                  closeMenu()
                  if (link.href === '/') handleHomeClick(event, pathname)
                }}
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={`${link.label}-${link.href}`}
                className={active === link.href ? 'nav-active' : ''}
                href={link.href}
                aria-current={active === link.href ? 'location' : undefined}
                onClick={closeMenu}
              >
                {link.label}
              </a>
            )
          ))}
          <NavLink to="/contact" className={({ isActive }) => `button button-outline mobile-reserve ${isActive ? 'contact-active' : ''}`} onClick={closeMenu}>
            CONTACT US
          </NavLink>
        </div>
        <NavLink to="/contact" className={({ isActive }) => `button button-outline header-reserve ${isActive ? 'contact-active' : ''}`}>
          CONTACT US
        </NavLink>
        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-links"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>
    </header>
  )
}

export default Navbar
