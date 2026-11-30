import { useState } from 'react'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { ArrowLeft, Loader2, Lock } from 'lucide-react'
import { getStripePromise } from '../../services/payment.js'

const appearance = {
  theme: 'night',
  variables: {
    colorPrimary: '#ff5a1f',
    colorBackground: '#0b0d0f',
    colorText: '#ffffff',
    colorDanger: '#ff5a1f',
    fontFamily: 'Inter',
    borderRadius: '0px',
  },
}

function SecureCheckoutForm({ email, onBack, onSuccess, onUnavailable }) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!stripe || !elements) return

    setIsProcessing(true)
    setErrorMessage('')
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
        confirmParams: {
          return_url: `${window.location.origin}/payment`,
          receipt_email: email,
        },
      })

      if (error) {
        setErrorMessage(error.message || 'Your payment could not be completed. Please try again.')
      } else if (paymentIntent?.status === 'succeeded') {
        await onSuccess(paymentIntent)
      } else {
        setErrorMessage('Your payment was not completed. Please try again or use another payment method.')
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Your payment could not be completed. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <form className="payment-card-form" noValidate onSubmit={handleSubmit}>
      <PaymentElement
        options={{ layout: 'tabs' }}
        onLoadError={onUnavailable}
      />
      {errorMessage && <p className="payment-error-alert" role="alert">{errorMessage}</p>}
      <button className="button button-primary payment-submit-button" type="submit" disabled={!stripe || !elements || isProcessing}>
        {isProcessing ? (
          <>
            <Loader2 className="payment-spinner" size={18} aria-hidden="true" />
            Processing payment...
          </>
        ) : (
          <>
            Pay now <Lock size={17} aria-hidden="true" />
          </>
        )}
      </button>
      <button className="payment-back-button" type="button" onClick={onBack} disabled={isProcessing}>
        <ArrowLeft size={15} aria-hidden="true" /> Back to details
      </button>
    </form>
  )
}

function CardStep({ clientSecret, data, onBack, onSuccess, onUnavailable }) {
  if (!clientSecret) {
    return (
      <div className="payment-error-alert" role="alert">
        The secure payment session is unavailable. Please return to your details and try again.
        <button className="payment-back-button" type="button" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" /> Back to details
        </button>
      </div>
    )
  }

  return (
    <>
      <p className="payment-secure-caption">
        <Lock size={16} aria-hidden="true" />
        Payments are encrypted and processed securely.
      </p>
      <Elements
        stripe={getStripePromise()}
        options={{ clientSecret, appearance }}
      >
        <SecureCheckoutForm
          email={data.email}
          onBack={onBack}
          onSuccess={onSuccess}
          onUnavailable={onUnavailable}
        />
      </Elements>
    </>
  )
}

export default CardStep
