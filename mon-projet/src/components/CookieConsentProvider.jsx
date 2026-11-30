import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CookieConsentContext, readCookieConsent, saveCookieConsent } from '../context/CookieConsentContext.js'

function CookieConsentBanner({ onSave }) {
  return (
    <aside
      className="cookie-consent-banner"
      role="dialog"
      aria-label="Cookie consent"
      aria-modal="false"
    >
      <p>We use cookies to make the site work and, with your consent, to understand how it is used.</p>
      <div className="cookie-consent-actions">
        <button
          type="button"
          className="cookie-consent-accept"
          onClick={() => onSave({ preferences: true, analytics: true, marketing: true })}
        >
          Accept all
        </button>
        <button
          type="button"
          className="cookie-consent-reject"
          onClick={() => onSave({ preferences: false, analytics: false, marketing: false })}
        >
          Reject non-essential
        </button>
        <Link to="/cookies">Customize</Link>
      </div>
    </aside>
  )
}

function CookieConsentProvider({ children }) {
  const { pathname } = useLocation()
  const [consent, setConsent] = useState(() => readCookieConsent())
  const [bannerOpen, setBannerOpen] = useState(() => !consent)

  const saveConsent = (choices) => {
    setConsent(saveCookieConsent(choices))
    setBannerOpen(false)
  }

  const openBanner = () => setBannerOpen(true)
  const visible = bannerOpen && pathname !== '/cookies'

  return (
    <CookieConsentContext.Provider value={{ consent, saveConsent, openBanner }}>
      {children}
      {visible && <CookieConsentBanner onSave={saveConsent} />}
    </CookieConsentContext.Provider>
  )
}

export default CookieConsentProvider
