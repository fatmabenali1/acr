import {
  ArrowRight,
  ArrowUp,
  Globe,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import {
  footerColumns,
  footerContact,
  footerSocialLinks,
  legalLinks,
} from '../data/footer.js'
import Logo from './Logo.jsx'
import { useCookieConsent } from '../hooks/useCookieConsent.js'

function SocialIcon({ label }) {
  if (label === 'Facebook') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4z" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  )
}

function FooterLink({ link }) {
  const { pathname } = useLocation()
  const isSectionRoute = ['/fleet', '/reviews', '/locations'].includes(link.href)
    && pathname.startsWith(`${link.href}/`)
  const isCurrentPage = pathname === link.href || isSectionRoute

  return (
    <Link to={link.href} aria-current={isCurrentPage ? 'page' : undefined}>
      {link.label}
    </Link>
  )
}

function FooterLegalLink({ link }) {
  const { pathname } = useLocation()
  const isCurrentPage = pathname === link.to

  return (
    <Link to={link.to} aria-current={isCurrentPage ? 'page' : undefined}>
      {link.label}
    </Link>
  )
}

function FooterMain() {
  const { openBanner } = useCookieConsent()
  const { pathname } = useLocation()

  const openCookieSettings = () => {
    if (pathname === '/cookies') {
      const preferences = document.getElementById('cookie-preferences-card')
      if (preferences) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        preferences.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
      }
      return
    }

    openBanner()
  }

  const backToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <div className="footer-main-section">
      <div className="footer-container">
        <div className="footer-main-grid">
          <div className="footer-brand-block">
            <Logo className="footer-brand" />
            <p>Your trusted car rental in Athens, just minutes from the airport.</p>
            <span className="footer-brand-note">Independent, professional car rental since 2005.</span>
            <div className="footer-social-links" aria-label="Social media">
              {footerSocialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ACR Car Rental on ${social.label}`}
                >
                  <SocialIcon label={social.label} />
                </a>
              ))}
            </div>
            <div className="footer-secure-payment" aria-label="Secure payment methods">
              <span className="footer-payment-security">
                <LockKeyhole size={15} strokeWidth={1.6} aria-hidden="true" />
                SSL 128-bit secure payments
              </span>
              <span className="footer-payment-pill">VISA</span>
              <span className="footer-payment-pill">MASTERCARD</span>
            </div>
          </div>

          <nav className="footer-nav-grid" aria-label="Footer navigation">
            {footerColumns.map((column) => (
              <section className="footer-nav-column" key={column.title}>
                <h2>{column.title}</h2>
                {column.links.map((link) => (
                  <FooterLink key={link.label} link={link} />
                ))}
              </section>
            ))}
          </nav>

          <section className="footer-contact-block" aria-labelledby="footer-contact-heading">
            <h2 id="footer-contact-heading">Get in touch</h2>
            <p className="footer-contact-intro">We are here 24/7 for your trip.</p>
            <ul className="footer-contact-list">
              {footerContact.phones.map((phone) => (
                <li key={phone}>
                  <Phone size={16} strokeWidth={1.6} aria-hidden="true" />
                  <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
                </li>
              ))}
              <li>
                <Mail size={16} strokeWidth={1.6} aria-hidden="true" />
                <a href={`mailto:${footerContact.email}`}>{footerContact.email}</a>
              </li>
              <li>
                <MapPin size={16} strokeWidth={1.6} aria-hidden="true" />
                <Link to="/contact">{footerContact.address}</Link>
              </li>
            </ul>
            <Link className="footer-contact-button" to="/contact">
              <span>Contact us</span>
              <span className="footer-contact-button-icon">
                <ArrowRight size={18} aria-hidden="true" />
              </span>
            </Link>
            <p className="footer-airport-open">
              <span className="footer-open-dot" aria-hidden="true" />
              Airport pick-up open 24/7 by appointment
            </p>
          </section>
        </div>

        <div className="footer-bottom-bar">
          <div className="footer-bottom-copy">
            <span>© 2026 ACR Car Rental. All rights reserved.</span>
            <small>ACR Car Rental is a trademark of KGH Tourism Corporation Limited.</small>
          </div>
          <nav className="footer-legal-links" aria-label="Legal and cookie settings">
            {legalLinks.map((link) => (
              <FooterLegalLink key={link.label} link={link} />
            ))}
            <button type="button" className="footer-cookie-settings" onClick={openCookieSettings}>
              Cookie settings
            </button>
            <span className="footer-language">
              <Globe size={15} aria-hidden="true" /> Global (EN)
            </span>
          </nav>
          <button type="button" className="footer-back-top" onClick={backToTop} aria-label="Back to top">
            <ArrowUp size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default FooterMain
