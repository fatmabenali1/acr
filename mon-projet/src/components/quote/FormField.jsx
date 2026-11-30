import { cloneElement } from 'react'

function FormField({
  id,
  label,
  error,
  description,
  required = false,
  className = '',
  children,
}) {
  const describedBy = [
    description ? `${id}-description` : null,
    error ? `${id}-error` : null,
  ].filter(Boolean).join(' ')

  const control = cloneElement(children, {
    id,
    name: children.props.name || id,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': describedBy || undefined,
  })

  return (
    <div className={`quote-field ${className}`.trim()}>
      <label htmlFor={id}>
        {label}
        {required && <span className="quote-required" aria-hidden="true"> *</span>}
      </label>
      {control}
      {description && <p className="quote-field-help" id={`${id}-description`}>{description}</p>}
      {error && <p className="quote-field-error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  )
}

export default FormField
