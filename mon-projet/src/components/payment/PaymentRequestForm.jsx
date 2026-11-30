import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'

// Replace this FormSubmit AJAX endpoint with your own form-service endpoint if needed.
const PAYMENT_REQUEST_ENDPOINT = 'https://formsubmit.co/ajax/info@acr.gr'

const initialValues = {
  reservationNumber: '',
  fullName: '',
  email: '',
  phone: '',
  amount: '',
  message: '',
  consent: false,
}

const validationOrder = ['reservationNumber', 'fullName', 'email', 'phone', 'amount', 'consent']

function validate(values) {
  const errors = {}
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const amountPattern = /^\d+(?:\.\d{1,2})?$/

  if (!values.reservationNumber.trim()) errors.reservationNumber = 'Enter your reservation number.'
  if (!values.fullName.trim()) errors.fullName = 'Enter your full name.'
  if (!values.email.trim() || !emailPattern.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  if (!values.phone.trim()) errors.phone = 'Enter your phone number.'
  if (!amountPattern.test(values.amount.trim()) || Number(values.amount) <= 0) {
    errors.amount = 'Enter an amount greater than zero with no more than 2 decimal places.'
  }
  if (!values.consent) errors.consent = 'Please agree to the Privacy Policy.'

  return errors
}

function PaymentRequestForm() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [isSending, setIsSending] = useState(false)
  const [isSent, setIsSent] = useState(false)
  const [sendFailed, setSendFailed] = useState(false)
  const fieldRefs = useRef({})

  const updateField = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setSendFailed(false)

    const firstInvalidField = validationOrder.find((field) => nextErrors[field])
    if (firstInvalidField) {
      fieldRefs.current[firstInvalidField]?.focus()
      return
    }

    const form = event.currentTarget
    const formData = new FormData(form)
    setIsSending(true)

    try {
      if (String(formData.get('_honey') || '').trim()) {
        setIsSent(true)
        return
      }

      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      })
      const result = await response.json().catch(() => null)

      if (!response.ok || !result?.success) {
        throw new Error('The form service could not accept this request.')
      }

      setIsSent(true)
    } catch {
      setSendFailed(true)
    } finally {
      setIsSending(false)
    }
  }

  if (isSent) {
    return (
      <section className="payment-unavailable payment-request" aria-labelledby="payment-request-success-heading">
        <h2 id="payment-request-success-heading">REQUEST SENT</h2>
        <div className="payment-request-result" role="status" aria-live="polite">
          <p>Thank you. Your request has been sent. We will contact you shortly.</p>
          <ul>
            <li><a href="tel:+302106022220">+30 210 6022220</a></li>
            <li><a href="tel:+302106624887">+30 210 6624887</a></li>
          </ul>
        </div>
      </section>
    )
  }

  return (
    <section className="payment-unavailable payment-request" aria-labelledby="payment-request-heading">
      <h2 id="payment-request-heading">PAYMENT REQUEST</h2>
      <p className="payment-request-intro">
        Fill in your details and we will contact you to complete your payment.
      </p>

      <form
        className="payment-request-form"
        action={PAYMENT_REQUEST_ENDPOINT}
        method="POST"
        noValidate
        onSubmit={handleSubmit}
        aria-busy={isSending}
      >
        <input type="hidden" name="_subject" value="ACR Car Rental payment request" />
        <input type="hidden" name="_template" value="table" />

        <div className="payment-request-honeypot" aria-hidden="true">
          <label htmlFor="payment-request-website">Leave this field empty</label>
          <input
            id="payment-request-website"
            name="_honey"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="payment-request-field payment-request-field-wide">
          <label htmlFor="payment-request-reservation">Reservation number <span aria-hidden="true">*</span></label>
          <input
            ref={(element) => { fieldRefs.current.reservationNumber = element }}
            id="payment-request-reservation"
            name="Reservation number"
            type="text"
            required
            maxLength={40}
            autoComplete="off"
            value={values.reservationNumber}
            aria-invalid={Boolean(errors.reservationNumber)}
            aria-describedby="payment-request-reservation-error"
            onChange={(event) => updateField('reservationNumber', event.target.value)}
          />
          <span className="payment-request-field-error" id="payment-request-reservation-error" role="status" aria-live="polite" hidden={!errors.reservationNumber}>
            {errors.reservationNumber}
          </span>
        </div>

        <div className="payment-request-field">
          <label htmlFor="payment-request-name">Full name <span aria-hidden="true">*</span></label>
          <input
            ref={(element) => { fieldRefs.current.fullName = element }}
            id="payment-request-name"
            name="Full name"
            type="text"
            required
            autoComplete="name"
            value={values.fullName}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby="payment-request-name-error"
            onChange={(event) => updateField('fullName', event.target.value)}
          />
          <span className="payment-request-field-error" id="payment-request-name-error" role="status" aria-live="polite" hidden={!errors.fullName}>
            {errors.fullName}
          </span>
        </div>

        <div className="payment-request-field">
          <label htmlFor="payment-request-email">Email <span aria-hidden="true">*</span></label>
          <input
            ref={(element) => { fieldRefs.current.email = element }}
            id="payment-request-email"
            name="Email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby="payment-request-email-error"
            onChange={(event) => updateField('email', event.target.value)}
          />
          <span className="payment-request-field-error" id="payment-request-email-error" role="status" aria-live="polite" hidden={!errors.email}>
            {errors.email}
          </span>
        </div>

        <div className="payment-request-field">
          <label htmlFor="payment-request-phone">Phone number <span aria-hidden="true">*</span></label>
          <input
            ref={(element) => { fieldRefs.current.phone = element }}
            id="payment-request-phone"
            name="Phone number"
            type="tel"
            required
            autoComplete="tel"
            value={values.phone}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby="payment-request-phone-error"
            onChange={(event) => updateField('phone', event.target.value)}
          />
          <span className="payment-request-field-error" id="payment-request-phone-error" role="status" aria-live="polite" hidden={!errors.phone}>
            {errors.phone}
          </span>
        </div>

        <div className="payment-request-field">
          <label htmlFor="payment-request-amount">Amount in EUR <span aria-hidden="true">*</span></label>
          <input
            ref={(element) => { fieldRefs.current.amount = element }}
            id="payment-request-amount"
            name="Amount in EUR"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            required
            value={values.amount}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby="payment-request-amount-error"
            onChange={(event) => updateField('amount', event.target.value)}
          />
          <span className="payment-request-field-error" id="payment-request-amount-error" role="status" aria-live="polite" hidden={!errors.amount}>
            {errors.amount}
          </span>
        </div>

        <div className="payment-request-field payment-request-field-wide">
          <label htmlFor="payment-request-message">Message <span className="payment-request-optional">(optional)</span></label>
          <textarea
            id="payment-request-message"
            name="Message"
            rows={4}
            maxLength={2000}
            value={values.message}
            onChange={(event) => updateField('message', event.target.value)}
          />
        </div>

        <div className="payment-request-field payment-request-field-wide">
          <div className="payment-request-consent">
            <input
              ref={(element) => { fieldRefs.current.consent = element }}
              id="payment-request-consent"
              name="Privacy consent"
              type="checkbox"
              value="Agreed"
              required
              checked={values.consent}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby="payment-request-consent-error"
              onChange={(event) => updateField('consent', event.target.checked)}
            />
            <label htmlFor="payment-request-consent">
              I agree to the processing of my data according to the <Link to="/privacy-policy">Privacy Policy</Link>.
            </label>
          </div>
          <span className="payment-request-field-error" id="payment-request-consent-error" role="status" aria-live="polite" hidden={!errors.consent}>
            {errors.consent}
          </span>
        </div>

        {sendFailed && (
          <div className="payment-request-send-error" role="alert" aria-live="assertive">
            <p>We could not send your request. Please try again or contact us:</p>
            <ul>
              <li><a href="tel:+302106022220">+30 210 6022220</a></li>
              <li><a href="tel:+302106624887">+30 210 6624887</a></li>
              <li><a href="mailto:info@acr.gr">info@acr.gr</a></li>
            </ul>
          </div>
        )}

        <button className="button button-primary payment-submit-button payment-request-submit" type="submit" disabled={isSending}>
          {isSending ? 'SENDING...' : 'SEND REQUEST'}
        </button>
      </form>
    </section>
  )
}

export default PaymentRequestForm
