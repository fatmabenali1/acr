import { Lock, ShieldCheck } from 'lucide-react'

const securityPoints = [
  'Card details are entered in Stripe PaymentElement',
  'ACR never receives or stores raw card data',
  'Payment is confirmed securely by Stripe',
]

function SecureCard() {
  return (
    <section className="payment-info-card" aria-labelledby="payment-secure-heading">
      <div className="payment-info-title">
        <ShieldCheck size={19} aria-hidden="true" />
        <h2 id="payment-secure-heading">Secure by design</h2>
      </div>
      <ul className="payment-security-list">
        {securityPoints.map((point, index) => (
          <li key={point}>
            {index === 0 ? <Lock size={15} aria-hidden="true" /> : <ShieldCheck size={15} aria-hidden="true" />}
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default SecureCard
