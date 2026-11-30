import { useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Reveal } from '../components/Shared.jsx'
import ControllerCard from '../components/legal/ControllerCard.jsx'
import PolicySection from '../components/legal/PolicySection.jsx'
import PolicyToc from '../components/legal/PolicyToc.jsx'
import { cookiePolicySections, cookieTypes } from '../data/cookiePolicy.js'
import { useCookieConsent } from '../hooks/useCookieConsent.js'

function CookiePreferenceRow({ cookieType, checked, onChange }) {
  const isNecessary = cookieType.name === 'Strictly necessary'
  const descriptionId = `cookie-description-${cookieType.name.toLowerCase().replace(/\s+/g, '-')}`

  return (
    <div className="cookie-preference-row">
      <div className="cookie-preference-copy">
        <div className="cookie-preference-title">
          <h3>{cookieType.name}</h3>
          {isNecessary && <span className="cookie-always-active">Always active</span>}
        </div>
        <p id={descriptionId}>{cookieType.description}</p>
      </div>
      <button
        type="button"
        className="cookie-switch"
        role="switch"
        aria-label={`${cookieType.name} cookies`}
        aria-describedby={descriptionId}
        aria-checked={isNecessary || checked}
        disabled={isNecessary}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  )
}

function CookiePreferencesCard() {
  const { consent, saveConsent } = useCookieConsent()
  const [choices, setChoices] = useState(() => ({
    preferences: consent?.preferences ?? false,
    analytics: consent?.analytics ?? false,
    marketing: consent?.marketing ?? false,
  }))
  const [saved, setSaved] = useState(false)

  const updateChoice = (category, value) => {
    setChoices((current) => ({ ...current, [category]: value }))
    setSaved(false)
  }

  const saveChoices = (nextChoices) => {
    setChoices(nextChoices)
    saveConsent(nextChoices)
    setSaved(true)
  }

  const acceptAll = () => saveChoices({
    preferences: true,
    analytics: true,
    marketing: true,
  })

  const rejectNonEssential = () => saveChoices({
    preferences: false,
    analytics: false,
    marketing: false,
  })

  return (
    <section
      className="cookie-preferences-card scroll-mt-28"
      id="cookie-preferences-card"
      aria-labelledby="cookie-preferences-heading"
    >
      <h2 id="cookie-preferences-heading">Your cookie preferences</h2>
      <div className="cookie-preference-list">
        {cookieTypes.map((cookieType) => (
          <CookiePreferenceRow
            key={cookieType.name}
            cookieType={cookieType}
            checked={cookieType.name === 'Strictly necessary' || choices[
              cookieType.name.toLowerCase()
            ]}
            onChange={(value) => updateChoice(cookieType.name.toLowerCase(), value)}
          />
        ))}
      </div>
      <div className="cookie-preference-actions">
        <button type="button" className="cookie-save-button" onClick={() => saveChoices(choices)}>
          Save my choices
        </button>
        <button type="button" className="cookie-outline-button" onClick={acceptAll}>
          Accept all
        </button>
        <button type="button" className="cookie-outline-button" onClick={rejectNonEssential}>
          Reject non-essential
        </button>
        <span className="cookie-preference-saved" aria-live="polite">
          {saved ? 'Preferences saved.' : ''}
        </span>
      </div>
    </section>
  )
}

function CookiesPage() {
  const backToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <section className="privacy-policy-page cookies-page" aria-labelledby="cookies-heading">
      <div className="privacy-policy-shell">
        <Reveal className="privacy-policy-intro">
          <span className="eyebrow">Legal</span>
          <h1 id="cookies-heading">
            Cookie Policy<span className="accent">.</span>
          </h1>
        </Reveal>

        <Reveal className="privacy-controller-reveal">
          <ControllerCard />
        </Reveal>

        <Reveal className="cookie-preferences-reveal">
          <CookiePreferencesCard />
        </Reveal>

        <div className="privacy-policy-layout cookies-policy-layout">
          <PolicyToc sections={cookiePolicySections} />
          <div className="privacy-policy-sections">
            {cookiePolicySections.map((section, index) => (
              <Reveal
                key={section.id}
                className="policy-section-reveal"
                delay={Math.min(index * 25, 150)}
              >
                <PolicySection section={section} />
              </Reveal>
            ))}
          </div>
          <div className="privacy-back-top-wrap">
            <button type="button" className="privacy-back-top" onClick={backToTop}>
              <ArrowUp size={16} aria-hidden="true" />
              Back to top
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CookiesPage
