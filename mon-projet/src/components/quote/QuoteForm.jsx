import { useEffect, useRef, useState } from 'react'
import { Calendar, Car, Clock, LoaderCircle, MapPin, Users } from 'lucide-react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { countries, quoteExtras, quoteLocations, quoteVehicleGroups } from '../../data/quote.js'
import { fleet } from '../../data/fleet.js'
import { sendQuote } from '../../services/sendQuote.js'
import ExtraCard from './ExtraCard.jsx'
import FormField from './FormField.jsx'
import QuoteSuccess from './QuoteSuccess.jsx'

const initialValues = {
  pickupLocation: '',
  dropoffLocation: '',
  sameAsPickup: true,
  pickupDate: '',
  pickupTime: '',
  returnDate: '',
  returnTime: '',
  vehicleCategory: '',
  transmission: 'No preference',
  passengers: '1',
  suitcases: '0',
  extras: { gps: false, babySeat: false, boosterSeat: false },
  childAgeWeight: '',
  fullName: '',
  email: '',
  phone: '',
  country: '',
  driverAge: '',
  flightNumber: '',
  comments: '',
  licenseConfirmed: false,
  consent: false,
  website: '',
}

function getDateTime(date, time) {
  if (!date || !time) return null
  const parsed = new Date(`${date}T${time}:00`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function getDurationDays(values) {
  const pickup = getDateTime(values.pickupDate, values.pickupTime)
  const dropoff = getDateTime(values.returnDate, values.returnTime)
  if (!pickup || !dropoff) return 1
  return Math.max(1, Math.ceil((dropoff.getTime() - pickup.getTime()) / 86400000))
}

function validateQuote(values) {
  const errors = {}
  const pickup = getDateTime(values.pickupDate, values.pickupTime)
  const dropoff = getDateTime(values.returnDate, values.returnTime)

  if (!values.pickupLocation) errors.pickupLocation = 'Select a pick-up location.'
  if (!values.sameAsPickup && !values.dropoffLocation) {
    errors.dropoffLocation = 'Select a drop-off location.'
  }
  if (!values.pickupDate) errors.pickupDate = 'Select a pick-up date.'
  if (!values.pickupTime) errors.pickupTime = 'Select a pick-up time.'
  if (pickup && pickup < new Date()) {
    errors.pickupDate = 'Pick-up date and time cannot be in the past.'
  }
  if (!values.returnDate) errors.returnDate = 'Select a return date.'
  if (!values.returnTime) errors.returnTime = 'Select a return time.'
  if (pickup && dropoff) {
    if (dropoff <= pickup) {
      errors.returnDate = 'Return date and time must be after pick-up.'
    } else if (dropoff.getTime() - pickup.getTime() < 86400000) {
      errors.returnDate = 'The minimum rental time is 24 hours.'
    }
  }
  if (!values.vehicleCategory) errors.vehicleCategory = 'Select a vehicle category.'
  if (values.extras.babySeat || values.extras.boosterSeat) {
    if (!values.childAgeWeight.trim()) errors.childAgeWeight = "Enter the child's age and weight."
  }
  if (!values.fullName.trim()) errors.fullName = 'Enter your full name.'
  if (!values.email.trim()) errors.email = 'Enter your e-mail address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid e-mail address.'
  }
  if (!values.phone.trim()) errors.phone = 'Enter your phone number, including country code.'
  else if (!/^\+\d[\d()\s.-]{6,}$/.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number with country code.'
  }
  if (!values.country) errors.country = 'Select your country.'
  if (!values.driverAge) errors.driverAge = "Select the driver's age range."
  if (!values.licenseConfirmed) errors.licenseConfirmed = 'Confirm the license and rental conditions.'
  if (!values.consent) errors.consent = 'Please read and accept the Privacy Policy.'

  return errors
}

function QuoteForm() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const quotePrefill = location.state && typeof location.state === 'object' ? location.state : {}
  const requestedCategory = searchParams.get('category') || ''
  const selectedCategory = fleet.some((vehicle) => vehicle.id === requestedCategory)
    ? requestedCategory
    : ''
  const [values, setValues] = useState({
    ...initialValues,
    vehicleCategory: selectedCategory,
    fullName: typeof quotePrefill.fullName === 'string' ? quotePrefill.fullName : '',
    email: typeof quotePrefill.email === 'string' ? quotePrefill.email : '',
    country: typeof quotePrefill.country === 'string' ? quotePrefill.country : '',
    pickupLocation: typeof quotePrefill.pickupLocation === 'string' ? quotePrefill.pickupLocation : '',
  })
  const quoteFormRef = useRef(null)
  const [errors, setErrors] = useState({})
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submittedData, setSubmittedData] = useState(null)
  const [minDate] = useState(() => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  })
  const childSeatSelected = values.extras.babySeat || values.extras.boosterSeat
  const hasPrefill = Boolean(
    quotePrefill.fullName || quotePrefill.email || quotePrefill.country || quotePrefill.pickupLocation,
  )

  useEffect(() => {
    if (!hasPrefill) return undefined
    const frameId = requestAnimationFrame(() => {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      quoteFormRef.current?.scrollIntoView({ behavior, block: 'start' })
    })
    return () => cancelAnimationFrame(frameId)
  }, [hasPrefill, location.key])

  const updateField = (name, value) => {
    const updatedValues = { ...values, [name]: value }
    setValues(updatedValues)
    if (hasAttemptedSubmit) setErrors(validateQuote(updatedValues))
    setSubmitError('')
  }

  const updateExtra = (name, checked) => {
    const updatedValues = { ...values, extras: { ...values.extras, [name]: checked } }
    setValues(updatedValues)
    if (hasAttemptedSubmit) setErrors(validateQuote(updatedValues))
    setSubmitError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setHasAttemptedSubmit(true)

    const nextErrors = validateQuote(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const request = {
      ...values,
      dropoffLocation: values.sameAsPickup ? values.pickupLocation : values.dropoffLocation,
      rentalDurationDays: getDurationDays(values),
    }
    const extras = [
      values.extras.gps ? 'gps' : null,
      values.extras.babySeat ? 'baby-seat' : null,
      values.extras.boosterSeat ? 'booster-seat' : null,
    ].filter(Boolean)
    const payload = {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      country: values.country,
      pickupLocation: values.pickupLocation,
      dropoffLocation: request.dropoffLocation,
      pickupDate: values.pickupDate,
      pickupTime: values.pickupTime,
      returnDate: values.returnDate,
      returnTime: values.returnTime,
      category: values.vehicleCategory,
      transmission: values.transmission,
      passengers: Number(values.passengers),
      suitcases: Number(values.suitcases),
      extras,
      childInfo: values.childAgeWeight.trim(),
      driverAge: values.driverAge,
      flight: values.flightNumber.trim(),
      comments: values.comments.trim(),
      licenseConfirmed: values.licenseConfirmed,
      consent: values.consent,
      website: values.website,
    }

    setIsSubmitting(true)
    setSubmitError('')
    try {
      const result = await sendQuote(payload)
      setSubmittedData({
        ...request,
        reservationNumber: result.reservationNumber,
      })
    } catch {
      setSubmitError('We could not send your request. Please try again or contact us at info@acr.gr / +30 2106022220.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setValues({ ...initialValues, vehicleCategory: selectedCategory })
    setErrors({})
    setHasAttemptedSubmit(false)
    setSubmitError('')
    setSubmittedData(null)
  }

  if (submittedData) {
    return <QuoteSuccess data={submittedData} onReset={resetForm} />
  }

  return (
    <form ref={quoteFormRef} className="quote-form-card" noValidate onSubmit={handleSubmit}>
      <div className="quote-honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          value={values.website}
          tabIndex={-1}
          aria-hidden="true"
          autoComplete="off"
          onChange={(event) => updateField('website', event.target.value)}
        />
      </div>
      <fieldset className="quote-step">
        <legend><span>01</span><MapPin size={17} aria-hidden="true" /> Trip details</legend>
        <div className="quote-field-grid">
          <FormField id="pickupLocation" label="Pick-up location" error={errors.pickupLocation} required>
            <select value={values.pickupLocation} onChange={(event) => updateField('pickupLocation', event.target.value)}>
              <option value="">Select a location</option>
              {quoteLocations.map((location) => <option key={location.slug} value={location.name}>{location.name}</option>)}
            </select>
          </FormField>

          {!values.sameAsPickup && (
            <FormField id="dropoffLocation" label="Drop-off location" error={errors.dropoffLocation} required>
              <select value={values.dropoffLocation} onChange={(event) => updateField('dropoffLocation', event.target.value)}>
                <option value="">Select a location</option>
                {quoteLocations.map((location) => <option key={location.slug} value={location.name}>{location.name}</option>)}
              </select>
            </FormField>
          )}
        </div>

        <label className="quote-inline-checkbox" htmlFor="sameAsPickup">
          <input
            id="sameAsPickup"
            type="checkbox"
            checked={values.sameAsPickup}
            onChange={(event) => updateField('sameAsPickup', event.target.checked)}
          />
          <span>Same as pick-up</span>
        </label>

        <div className="quote-date-grid">
          <FormField id="pickupDate" label={<><Calendar size={13} aria-hidden="true" /> Pick-up date</>} error={errors.pickupDate} required>
            <input type="date" min={minDate} value={values.pickupDate} onChange={(event) => updateField('pickupDate', event.target.value)} />
          </FormField>
          <FormField id="pickupTime" label="Pick-up time" error={errors.pickupTime} required>
            <input type="time" value={values.pickupTime} onChange={(event) => updateField('pickupTime', event.target.value)} />
          </FormField>
          <FormField id="returnDate" label={<><Calendar size={13} aria-hidden="true" /> Return date</>} error={errors.returnDate} required>
            <input type="date" min={values.pickupDate || minDate} value={values.returnDate} onChange={(event) => updateField('returnDate', event.target.value)} />
          </FormField>
          <FormField id="returnTime" label="Return time" error={errors.returnTime} required>
            <input type="time" value={values.returnTime} onChange={(event) => updateField('returnTime', event.target.value)} />
          </FormField>
        </div>
        <p className="quote-field-help quote-after-hours-note">
          Delivery and collection at the airport are available 24/7. A small after-hours fee applies between 23:00 and 07:00.
        </p>
        <p className="quote-duration" aria-live="polite">
          <Clock size={15} aria-hidden="true" />
          Rental duration: {getDurationDays(values)} {getDurationDays(values) === 1 ? 'day' : 'days'}
        </p>
      </fieldset>

      <fieldset className="quote-step">
        <legend><span>02</span><Car size={17} aria-hidden="true" /> Vehicle</legend>
        <FormField id="vehicleCategory" label="Vehicle category" error={errors.vehicleCategory} required>
          <select value={values.vehicleCategory} onChange={(event) => updateField('vehicleCategory', event.target.value)}>
            <option value="">Select a category</option>
            {quoteVehicleGroups.map(({ group, vehicles }) => (
              <optgroup key={group} label={group}>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>{vehicle.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </FormField>

        <fieldset className="quote-radio-group">
          <legend>Transmission preference</legend>
          {['Manual', 'Automatic', 'No preference'].map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="transmission"
                value={option}
                checked={values.transmission === option}
                onChange={(event) => updateField('transmission', event.target.value)}
              />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>

        <div className="quote-field-grid">
          <FormField id="passengers" label={<><Users size={13} aria-hidden="true" /> Number of passengers</>}>
            <select value={values.passengers} onChange={(event) => updateField('passengers', event.target.value)}>
              {Array.from({ length: 9 }, (_, index) => String(index + 1)).map((count) => <option key={count} value={count}>{count}</option>)}
            </select>
          </FormField>
          <FormField id="suitcases" label="Number of large suitcases">
            <select value={values.suitcases} onChange={(event) => updateField('suitcases', event.target.value)}>
              {Array.from({ length: 9 }, (_, index) => String(index)).map((count) => <option key={count} value={count}>{count}</option>)}
            </select>
          </FormField>
        </div>
      </fieldset>

      <fieldset className="quote-step">
        <legend><span>03</span> Extras</legend>
        <div className="quote-extras-grid">
          {quoteExtras.map((extra) => (
            <ExtraCard
              key={extra.id}
              id={extra.id}
              label={extra.label}
              checked={values.extras[extra.id]}
              onChange={(checked) => updateExtra(extra.id, checked)}
            />
          ))}
        </div>
        {childSeatSelected && (
          <FormField
            id="childAgeWeight"
            label="Child's age and weight"
            error={errors.childAgeWeight}
            required
            className="quote-child-field"
          >
            <input
              type="text"
              value={values.childAgeWeight}
              onChange={(event) => updateField('childAgeWeight', event.target.value)}
              placeholder="For example, 3 years, 15 kg"
            />
          </FormField>
        )}
        <p className="quote-field-help quote-extras-note">
          GPS and child seats are available for an additional fee, depending on the rental duration.
        </p>
      </fieldset>

      <fieldset className="quote-step quote-step-last">
        <legend><span>04</span> Your details</legend>
        <div className="quote-field-grid">
          <FormField id="fullName" label="Full name" error={errors.fullName} required>
            <input type="text" autoComplete="name" value={values.fullName} onChange={(event) => updateField('fullName', event.target.value)} />
          </FormField>
          <FormField id="email" label="E-mail" error={errors.email} required>
            <input type="email" autoComplete="email" value={values.email} onChange={(event) => updateField('email', event.target.value)} />
          </FormField>
          <FormField id="phone" label="Phone (with country code)" error={errors.phone} required>
            <input type="tel" autoComplete="tel" placeholder="+30 210 0000000" value={values.phone} onChange={(event) => updateField('phone', event.target.value)} />
          </FormField>
          <FormField id="country" label="Country" error={errors.country} required>
            <select autoComplete="country-name" value={values.country} onChange={(event) => updateField('country', event.target.value)}>
              <option value="">Select your country</option>
              {countries.map((country) => <option key={country} value={country}>{country}</option>)}
            </select>
          </FormField>
          <FormField
            id="driverAge"
            label="Driver's age"
            error={errors.driverAge}
            description="Minimum age is 23 for most categories and 25 for other categories. Drivers over 75 must contact us by e-mail before booking."
            required
          >
            <select value={values.driverAge} onChange={(event) => updateField('driverAge', event.target.value)}>
              <option value="">Select age range</option>
              <option value="23-24">23-24</option>
              <option value="25-74">25-74</option>
              <option value="75+">75+</option>
            </select>
          </FormField>
          <FormField id="flightNumber" label="Flight number (optional)">
            <input type="text" value={values.flightNumber} onChange={(event) => updateField('flightNumber', event.target.value)} />
          </FormField>
        </div>

        <FormField id="comments" label="Comments / special requests">
          <textarea rows="4" value={values.comments} onChange={(event) => updateField('comments', event.target.value)} />
        </FormField>

        <div className="quote-consent-field">
          <div className="quote-consent-row">
            <input
              id="licenseConfirmed"
              type="checkbox"
              checked={values.licenseConfirmed}
              aria-labelledby="license-statement license-conditions-link"
              aria-invalid={errors.licenseConfirmed ? 'true' : 'false'}
              aria-describedby={errors.licenseConfirmed ? 'licenseConfirmed-error' : undefined}
              onChange={(event) => updateField('licenseConfirmed', event.target.checked)}
            />
            <label id="license-statement" htmlFor="licenseConfirmed">
              I confirm that I hold a valid driver's license issued at least 1 year ago and I have read the
            </label>
            <Link id="license-conditions-link" to="/conditions" target="_blank" rel="noopener noreferrer">
              Rental Conditions
            </Link>
          </div>
          {errors.licenseConfirmed && (
            <p className="quote-field-error" id="licenseConfirmed-error" role="alert">
              {errors.licenseConfirmed}
            </p>
          )}
        </div>

        <div className="quote-consent-field">
          <div className="quote-consent-row">
            <input
              id="privacyConsent"
              name="consent"
              type="checkbox"
              required
              checked={values.consent}
              aria-labelledby="privacy-consent-label privacy-consent-link"
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? 'privacyConsent-error' : undefined}
              onChange={(event) => updateField('consent', event.target.checked)}
            />
            <label id="privacy-consent-label" htmlFor="privacyConsent">I have read the</label>
            <Link
              id="privacy-consent-link"
              to="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </Link>
          </div>
          {errors.consent && (
            <p className="quote-field-error" id="privacyConsent-error" role="alert">
              {errors.consent}
            </p>
          )}
        </div>

        {submitError && <p className="quote-submit-error" role="alert">{submitError}</p>}

        <button className="button button-primary quote-submit-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <LoaderCircle className="quote-spinner" size={18} aria-hidden="true" />
              SENDING...
            </>
          ) : (
            <>
              Request a Quote <span aria-hidden="true">→</span>
            </>
          )}
        </button>
        <p className="quote-recaptcha-note">
          This site is protected by reCAPTCHA and the Google{' '}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a>
          {' '}apply. Read our{' '}
          <Link to="/privacy-policy">Privacy Policy</Link>
          {' '}for details about how we handle your data.
        </p>
      </fieldset>
    </form>
  )
}

export default QuoteForm
