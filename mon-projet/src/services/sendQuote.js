const failureMessage = 'We could not send your request. Please try again or contact us at info@acr.gr / +30 2106022220.'

export async function sendQuote(data) {
  // Cause: VITE_API_URL was unset, so the client rejected before fetching; the API also wrongly required unrelated Stripe secrets to start.
  const apiUrl = import.meta.env.VITE_API_URL?.trim()
    || (import.meta.env.DEV ? 'http://localhost:4242' : '')
  if (!apiUrl) throw new Error(failureMessage)

  let response
  try {
    response = await fetch(`${apiUrl.replace(/\/+$/, '')}/api/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  } catch {
    throw new Error(failureMessage)
  }

  let result
  try {
    result = await response.json()
  } catch {
    throw new Error(failureMessage)
  }

  if (
    !response.ok
    || result?.ok !== true
    || typeof result.reservationNumber !== 'string'
    || !/^ACR-\d{8}-[A-Z0-9]{4}$/.test(result.reservationNumber)
  ) {
    throw new Error(failureMessage)
  }

  return {
    reservationNumber: result.reservationNumber,
  }
}
