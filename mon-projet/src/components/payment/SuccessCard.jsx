import { CheckCircle2, Printer } from 'lucide-react'
import { Link } from 'react-router-dom'

function SuccessCard({ details, receipt }) {
  const paidDate = new Date(receipt.paidAt)
  const dateTime = paidDate.toISOString()
  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Athens',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(paidDate)
  const email = receipt.email || details.email
  const recap = [
    ['Reservation number', details.reservationNumber],
    ['Amount paid', `€${Number(receipt.amount).toFixed(2)}`],
    ['Receipt number', receipt.paymentReference],
    ['Date (Europe/Athens)', dateLabel],
  ]

  return (
    <section className="payment-success-card" aria-labelledby="payment-success-heading" aria-live="polite">
      <CheckCircle2 size={54} strokeWidth={1.5} aria-hidden="true" />
      <h2 id="payment-success-heading">PAYMENT RECEIVED.</h2>
      <p className="payment-success-message">
        A receipt has been sent to your email: {email}.
      </p>
      <dl className="payment-receipt">
        {recap.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {label === 'Date (Europe/Athens)' ? <time dateTime={dateTime}>{value}</time> : value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="payment-success-actions">
        <button className="button button-outline payment-print-button" type="button" onClick={() => window.print()}>
          Print receipt <Printer size={16} aria-hidden="true" />
        </button>
        <Link className="button button-primary" to="/">Back to home</Link>
      </div>
    </section>
  )
}

export default SuccessCard
