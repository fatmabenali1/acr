import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { countries, locations, quickQuoteData } from '../data/quickQuote.js'
import { Button, Reveal, SectionTitle } from './Shared.jsx'

function Allocation() {
  const navigate = useNavigate()
  const [values, setValues] = useState({
    fullName: '',
    email: '',
    country: '',
    pickupLocation: '',
  })
  const [errors, setErrors] = useState({})

  function validate(valuesToValidate) {
    const nextErrors = {}

    quickQuoteData.fields.forEach((field) => {
      const value = valuesToValidate[field.name].trim()
      if (!value) {
        nextErrors[field.name] = field.requiredMessage
      } else if (field.invalidMessage && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        nextErrors[field.name] = field.invalidMessage
      }
    })

    if (valuesToValidate.country && !countries.includes(valuesToValidate.country)) {
      nextErrors.country = quickQuoteData.fields.find((field) => field.name === 'country').requiredMessage
    }
    if (valuesToValidate.pickupLocation && !locations.some((location) => location.name === valuesToValidate.pickupLocation)) {
      nextErrors.pickupLocation = quickQuoteData.fields.find((field) => field.name === 'pickupLocation').requiredMessage
    }
    return nextErrors
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    navigate('/quote', {
      state: {
        fullName: values.fullName,
        email: values.email,
        country: values.country,
        pickupLocation: values.pickupLocation,
      },
    })
  }

  function handleChange(name, value) {
    setValues((currentValues) => ({ ...currentValues, [name]: value }))
    setErrors((currentErrors) => {
      if (!currentErrors[name]) return currentErrors
      const nextErrors = { ...currentErrors }
      delete nextErrors[name]
      return nextErrors
    })
  }

  return (
    <section className="allocation-section section-pad" id="experience" aria-labelledby="allocation-heading">
      <Reveal className="shell">
        <div className="allocation-panel">
          <div className="allocation-copy">
            <span className="eyebrow"><span className="status-dot" /> {quickQuoteData.label}</span>
            <SectionTitle id="allocation-heading">
              {quickQuoteData.heading[0]}<br />
              {quickQuoteData.heading[1].replace(/\.$/, '')}<span className="accent">.</span>
            </SectionTitle>
            <p>{quickQuoteData.paragraph}</p>
            <div className="allocation-note">
              <span>{quickQuoteData.stat.value}</span>
              <div><b>{quickQuoteData.stat.title}</b><small>{quickQuoteData.stat.detail}</small></div>
            </div>
            <span className="allocation-watermark" aria-hidden="true">{quickQuoteData.watermark}</span>
          </div>
          <div className="allocation-form-wrap">
            <div className="form-heading">
              <span className="eyebrow">{quickQuoteData.formTitle}</span>
              <span>{quickQuoteData.formStep}</span>
            </div>
            <form className="allocation-form" noValidate onSubmit={handleSubmit}>
              {quickQuoteData.fields.map((field) => {
                const errorId = `${field.name}-error`
                const controlProps = {
                  id: field.name,
                  name: field.name,
                  value: values[field.name],
                  required: true,
                  'aria-invalid': Boolean(errors[field.name]),
                  'aria-describedby': errors[field.name] ? errorId : undefined,
                  onChange: (event) => handleChange(field.name, event.target.value),
                }

                return (
                  <label key={field.name} htmlFor={field.name}>
                    <span>{field.label}</span>
                    {field.name === 'country' ? (
                      <select {...controlProps} autoComplete={field.autoComplete}>
                        <option value="" disabled>{field.placeholder}</option>
                        {countries.map((country) => <option key={country} value={country}>{country}</option>)}
                      </select>
                    ) : field.name === 'pickupLocation' ? (
                      <select {...controlProps}>
                        <option value="" disabled>{field.placeholder}</option>
                        {locations.map((location) => (
                          <option key={location.slug} value={location.name}>{location.name}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        {...controlProps}
                        type={field.type}
                        autoComplete={field.autoComplete}
                        placeholder={field.placeholder}
                      />
                    )}
                    {errors[field.name] && (
                      <small className="allocation-field-error" id={errorId} role="alert">
                        {errors[field.name]}
                      </small>
                    )}
                  </label>
                )
              })}
              <Button type="submit" className="form-submit">
                {quickQuoteData.submitLabel} <ArrowRight size={17} aria-hidden="true" />
              </Button>
              <p className="privacy-note">{quickQuoteData.privacyNote}</p>
            </form>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default Allocation
