import { useRef, useState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import FormField from '../quote/FormField.jsx'

const initialValues = {
  reservationNumber: '',
  customerName: '',
  email: '',
  amount: '',
  phone: '',
}

function validate(values) {
  const errors = {}
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const amountPattern = /^(?:\d+|\d*\.\d{1,2})$/

  if (!/^[A-Za-z0-9-]{4,12}$/.test(values.reservationNumber.trim())) {
    errors.reservationNumber = 'Enter a reservation number with 4 to 12 letters, digits or dashes.'
  }
  if (!values.customerName.trim()) errors.customerName = 'Enter your full name.'
  else if (values.customerName.trim().length > 200) errors.customerName = 'Your name must be 200 characters or fewer.'
  if (!values.email.trim()) errors.email = 'Enter your email address.'
  else if (values.email.trim().length > 254 || !emailPattern.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  const amount = Number(values.amount)
  if (!amountPattern.test(values.amount.trim()) || amount <= 0 || amount > 20000) {
    errors.amount = 'Enter an amount from €0.01 to €20,000.00 with up to 2 decimal places.'
  }
  if (values.phone && !/^\+?\d{8,15}$/.test(values.phone)) {
    errors.phone = 'Enter 8 to 15 digits, with an optional leading + and no spaces.'
  }

  return errors
}

function DetailsForm({ initialDetails, isPreparing, submitError, onContinue }) {
  const [values, setValues] = useState(() => ({ ...initialValues, ...initialDetails }))
  const [errors, setErrors] = useState({})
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
    const firstInvalidField = ['reservationNumber', 'customerName', 'email', 'amount', 'phone']
      .find((field) => nextErrors[field])
    if (firstInvalidField) {
      fieldRefs.current[firstInvalidField]?.focus()
      return
    }

    await onContinue({
      reservationNumber: values.reservationNumber.trim(),
      customerName: values.customerName.trim(),
      email: values.email.trim(),
      amount: values.amount.trim(),
      phone: values.phone.trim(),
    })
  }

  return (
    <form className="payment-details-form" noValidate onSubmit={handleSubmit}>
      <fieldset className="payment-form-section">
        <legend>Payment details</legend>
        <div className="payment-field-grid">
          <FormField id="payment-reservation-number" label="Reservation number" error={errors.reservationNumber} required>
            <input
              ref={(element) => { fieldRefs.current.reservationNumber = element }}
              required
              maxLength={12}
              autoComplete="off"
              value={values.reservationNumber}
              onChange={(event) => updateField('reservationNumber', event.target.value)}
            />
          </FormField>
          <FormField id="payment-customer-name" label="Full name" error={errors.customerName} required>
            <input
              ref={(element) => { fieldRefs.current.customerName = element }}
              required
              maxLength={200}
              autoComplete="name"
              value={values.customerName}
              onChange={(event) => updateField('customerName', event.target.value)}
            />
          </FormField>
          <FormField id="payment-email" label="Email" error={errors.email} required>
            <input
              ref={(element) => { fieldRefs.current.email = element }}
              required
              type="email"
              maxLength={254}
              autoComplete="email"
              value={values.email}
              onChange={(event) => updateField('email', event.target.value)}
            />
          </FormField>
          <div className="payment-amount-wrap">
            <FormField id="payment-amount" label="Amount (EUR)" error={errors.amount} required>
              <input
                ref={(element) => { fieldRefs.current.amount = element }}
                required
                inputMode="decimal"
                maxLength={8}
                placeholder="100.00"
                value={values.amount}
                onChange={(event) => updateField('amount', event.target.value)}
              />
            </FormField>
            <span className="payment-currency-prefix" aria-hidden="true">€</span>
          </div>
          <FormField id="payment-phone" label="Phone (optional)" error={errors.phone}>
            <input
              ref={(element) => { fieldRefs.current.phone = element }}
              type="tel"
              maxLength={16}
              autoComplete="tel"
              placeholder="+306912345678"
              value={values.phone}
              onChange={(event) => updateField('phone', event.target.value)}
            />
          </FormField>
        </div>
      </fieldset>

      {submitError && <p className="payment-error-alert" role="alert">{submitError}</p>}
      <button className="button button-primary payment-submit-button" type="submit" disabled={isPreparing}>
        {isPreparing ? (
          <>
            <Loader2 className="payment-spinner" size={18} aria-hidden="true" />
            Preparing payment...
          </>
        ) : (
          <>
            Continue to payment <ArrowRight size={17} aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  )
}

export default DetailsForm
