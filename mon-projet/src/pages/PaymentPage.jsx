import { Link } from 'react-router-dom'
import { Reveal, SectionTitle } from '../components/Shared.jsx'
import CancellationCard from '../components/payment/CancellationCard.jsx'
import HelpCard from '../components/payment/HelpCard.jsx'
import HowItWorksCard from '../components/payment/HowItWorksCard.jsx'
import PaymentRequestForm from '../components/payment/PaymentRequestForm.jsx'
import SecureCard from '../components/payment/SecureCard.jsx'

function PaymentPage() {
  return (
    <section className="payment-page section-pad" aria-labelledby="payment-heading">
      <div className="payment-shell">
        <Reveal className="payment-intro">
          <SectionTitle id="payment-heading" eyebrow="SECURE PAYMENT" className="payment-page-heading">
            Secure payment gateway<span className="accent">.</span>
          </SectionTitle>
          <p>
            Upon our confirmation for your reservation and the amount to be deposited, fill in your details and pay securely, right here. Card payments are processed by Stripe.
          </p>
        </Reveal>

        <div className="payment-layout">
          <div className="payment-main-column">
            <Reveal>
              <PaymentRequestForm />
            </Reveal>
          </div>

          <aside className="payment-sidebar" aria-label="Payment information">
            <Reveal className="payment-sidebar-reveal">
              <HowItWorksCard />
            </Reveal>
            <Reveal className="payment-sidebar-reveal" delay={30}>
              <SecureCard />
            </Reveal>
            <Reveal className="payment-sidebar-reveal" delay={60}>
              <CancellationCard />
            </Reveal>
            <Reveal className="payment-sidebar-reveal" delay={90}>
              <HelpCard />
            </Reveal>
          </aside>
        </div>

        <Reveal className="payment-terms-reveal" delay={80}>
          <section className="payment-terms-card" aria-labelledby="payment-terms-heading">
            <h2 id="payment-terms-heading">Terms and Conditions</h2>
            <p>
              Card payments are processed by Stripe. ACR does not receive or store card numbers, security codes or expiry dates.
            </p>
            <Link to="/conditions">For more details, read our Terms and Conditions <span aria-hidden="true">→</span></Link>
          </section>
        </Reveal>
      </div>
    </section>
  )
}

export default PaymentPage
