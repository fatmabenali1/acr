import { SectionTitle, Reveal } from '../components/Shared.jsx'
import QuoteForm from '../components/quote/QuoteForm.jsx'
import HelpCard from '../components/quote/HelpCard.jsx'
import RatesIncluded from '../components/quote/RatesIncluded.jsx'

function QuotePage() {
  return (
    <section className="quote-page section-pad" aria-labelledby="quote-page-heading">
      <div className="quote-page-shell">
        <Reveal className="quote-page-intro">
          <SectionTitle
            id="quote-page-heading"
            eyebrow="Rates & reservations"
            className="quote-page-heading"
          >
            Request a quote<span className="accent">.</span>
          </SectionTitle>
          <p>Tell us about your trip and we will send you the best rate for your dates. No hidden fees.</p>
        </Reveal>

        <div className="quote-layout">
          <div className="quote-form-column">
            <Reveal className="quote-form-reveal">
              <QuoteForm />
            </Reveal>
          </div>
          <aside className="quote-sidebar" aria-label="Rates and contact information">
            <Reveal className="quote-sidebar-reveal">
              <RatesIncluded />
            </Reveal>
            <Reveal className="quote-sidebar-reveal" delay={70}>
              <HelpCard />
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default QuotePage
