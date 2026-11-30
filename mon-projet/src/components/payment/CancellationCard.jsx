import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function CancellationCard() {
  return (
    <section className="payment-info-card" aria-labelledby="payment-cancellation-heading">
      <h2 id="payment-cancellation-heading">Cancellation Policy</h2>
      <p>
        Free cancellation up to 7 days before pick-up. For later cancellations, the deposit is not refundable.
      </p>
      <Link className="payment-info-link" to="/conditions">
        Read our Terms &amp; Conditions <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </section>
  )
}

export default CancellationCard
