import { createContext } from 'react'

const STORAGE_KEY = 'acr-cookie-consent'
const CONSENT_CATEGORIES = ['necessary', 'preferences', 'analytics', 'marketing']
export const CookieConsentContext = createContext(null)
let consentSnapshot = null

function isValidConsent(consent) {
  if (!consent || consent.necessary !== true) return false
  if (!CONSENT_CATEGORIES.every((category) => typeof consent[category] === 'boolean')) return false

  const savedAt = new Date(consent.savedAt)
  if (Number.isNaN(savedAt.getTime())) return false

  const expiresAt = new Date(savedAt)
  expiresAt.setMonth(expiresAt.getMonth() + 12)
  return Date.now() < expiresAt.getTime()
}

export function readCookieConsent() {
  if (typeof window === 'undefined') return null

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY)
    if (!storedValue) return null

    const consent = JSON.parse(storedValue)
    return isValidConsent(consent) ? consent : null
  } catch {
    return null
  }
}

export function saveCookieConsent(choices) {
  const consent = {
    necessary: true,
    preferences: choices.preferences === true,
    analytics: choices.analytics === true,
    marketing: choices.marketing === true,
    savedAt: new Date().toISOString(),
  }

  consentSnapshot = consent
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(consent))
  } catch {
    // Keep the selection active for this visit if browser storage is unavailable.
  }

  return consent
}

export function hasConsent(category) {
  if (!CONSENT_CATEGORIES.includes(category)) return false
  const consent = consentSnapshot || readCookieConsent()
  return isValidConsent(consent) && consent[category] === true
}
