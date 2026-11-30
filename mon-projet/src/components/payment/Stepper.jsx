const steps = [
  { number: 1, label: 'Details' },
  { number: 2, label: 'Payment' },
  { number: 3, label: 'Confirmation' },
]

function Stepper({ currentStep }) {
  return (
    <ol className="payment-stepper" aria-label="Payment progress">
      {steps.map((step) => (
        <li
          key={step.number}
          className={[
            'payment-stepper-step',
            step.number < currentStep ? 'is-complete' : '',
            step.number === currentStep ? 'is-active' : '',
          ].filter(Boolean).join(' ')}
          aria-current={step.number === currentStep ? 'step' : undefined}
        >
          <span className="payment-stepper-number">{step.number}</span>
          <span className="payment-stepper-label">{step.label}</span>
        </li>
      ))}
    </ol>
  )
}

export default Stepper
