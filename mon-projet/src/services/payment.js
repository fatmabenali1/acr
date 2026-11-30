import { loadStripe } from '@stripe/stripe-js'

let stripePromise
let pendingCreateRequest

const apiUrl = import.meta.env.VITE_API_URL
const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
const hasPublishableKey = /^pk_(test|live)_[A-Za-z0-9]+$/.test(publishableKey ?? '')

export class PaymentUnavailableError extends Error {
  constructor(message = 'Online payment is temporarily unavailable.') {
    super(message)
    this.name = 'PaymentUnavailableError'
  }
}

export function getPaymentConfiguration() {
  const available = Boolean(apiUrl?.trim() && hasPublishableKey)
  return { available, apiUrl: available ? apiUrl.trim().replace(/\/+$/, '') : '' }
}

export function getStripePromise() {
  if (!getPaymentConfiguration().available) return null
  if (!stripePromise) stripePromise = loadStripe(publishableKey)
  return stripePromise
}

export async function checkPaymentAvailability() {
  const config = getPaymentConfiguration()
  if (!config.available) return false

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 5000)
  try {
    const [stripe, response] = await Promise.all([
      getStripePromise(),
      fetch(`${config.apiUrl}/health`, { signal: controller.signal }),
    ])
    return Boolean(stripe && response.ok)
  } catch {
    return false
  } finally {
    window.clearTimeout(timeout)
  }
}

function getIdempotencyKey(fingerprint) {
  if (pendingCreateRequest?.fingerprint !== fingerprint) {
    if (!globalThis.crypto?.randomUUID) {
      throw new Error('Secure payment could not be initialized in this browser.')
    }
    pendingCreateRequest = {
      fingerprint,
      key: globalThis.crypto.randomUUID(),
    }
  }
  return pendingCreateRequest.key
}

export async function createPaymentIntent(data) {
  const config = getPaymentConfiguration()
  if (!config.available) throw new PaymentUnavailableError()

  const payload = {
    reservation_number: data.reservationNumber,
    customer_name: data.customerName,
    email: data.email,
    amount: data.amount,
    phone: data.phone || '',
  }
  const fingerprint = JSON.stringify(payload)
  const idempotencyKey = getIdempotencyKey(fingerprint)
  let response
  try {
    response = await fetch(`${config.apiUrl}/api/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new PaymentUnavailableError()
  }

  let result
  try {
    result = await response.json()
  } catch {
    if (response.status >= 500) throw new PaymentUnavailableError()
    throw new Error('The payment service returned an invalid response.')
  }

  if (response.status >= 500) throw new PaymentUnavailableError()
  if (!response.ok) {
    throw new Error(result?.error || 'Unable to prepare your payment. Please check your details and try again.')
  }
  if (typeof result?.client_secret !== 'string' || !result.client_secret.trim()) {
    throw new Error('The payment service did not provide a valid payment session.')
  }

  pendingCreateRequest = undefined
  return result.client_secret
}

export async function getPaymentStatus(paymentIntentId) {
  const config = getPaymentConfiguration()
  if (!config.available) throw new PaymentUnavailableError()

  let response
  try {
    response = await fetch(`${config.apiUrl}/api/payment-status/${encodeURIComponent(paymentIntentId)}`)
  } catch {
    throw new PaymentUnavailableError()
  }

  if (response.status >= 500) throw new PaymentUnavailableError()
  if (!response.ok) throw new Error('Unable to verify payment status.')

  const result = await response.json()
  return result.status
}

export async function waitForWebhookConfirmation(paymentIntentId) {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const status = await getPaymentStatus(paymentIntentId)
    if (status === 'succeeded' || status === 'payment_failed') return status
    await new Promise((resolve) => window.setTimeout(resolve, 500))
  }
  return 'pending'
}
