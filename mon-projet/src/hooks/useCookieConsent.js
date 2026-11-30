import { useContext } from 'react'
import { CookieConsentContext, hasConsent } from '../context/CookieConsentContext.js'

export { hasConsent }

export function useCookieConsent() {
  const context = useContext(CookieConsentContext)
  if (!context) throw new Error('useCookieConsent must be used within CookieConsentProvider')
  return context
}
