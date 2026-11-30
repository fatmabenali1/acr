import { ArrowRight, ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '../components/Shared.jsx'
import ControllerCard from '../components/legal/ControllerCard.jsx'
import PolicySection from '../components/legal/PolicySection.jsx'
import PolicyToc from '../components/legal/PolicyToc.jsx'
import { privacyPolicySections } from '../data/privacyPolicy.js'

function PrivacyPolicyPage() {
  const backToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <section className="privacy-policy-page" aria-labelledby="privacy-policy-heading">
      <div className="privacy-policy-shell">
        <Reveal className="privacy-policy-intro">
          <span className="eyebrow">Legal</span>
          <h1 id="privacy-policy-heading">
            Privacy Policy<span className="accent">.</span>
          </h1>
          <p>
            This policy on personal data processing/protection (hereinafter "Policy") informs about the collection, storage, processing and use of your personal data in accordance with the paragraphs below.
          </p>
          <p>
            The company "KGH TOURISM CORPORATION LIMITED" (hereinafter Athens Car Rental ACR or "Company" or "we" or "us"), having its registered office at Koropi, Attica, 3rd Km Markopoulou-Paianias Avenue, Tel.: +302106022220, contact email: info@acr.gr, acting as the Controller, collects, stores, uses and generally processes your personal data.
          </p>
        </Reveal>

        <Reveal className="privacy-controller-reveal">
          <ControllerCard />
        </Reveal>

        <div className="privacy-policy-layout">
          <PolicyToc sections={privacyPolicySections} />
          <div className="privacy-policy-sections">
            {privacyPolicySections.map((section, index) => (
              <Reveal
                key={section.id}
                className="policy-section-reveal"
                delay={Math.min(index * 25, 150)}
              >
                <PolicySection section={section} />
              </Reveal>
            ))}
          </div>

          <div className="privacy-back-top-wrap">
            <button type="button" className="privacy-back-top" onClick={backToTop}>
              <ArrowUp size={16} aria-hidden="true" />
              Back to top
            </button>
          </div>

          <Reveal>
            <section className="privacy-policy-cta" aria-labelledby="privacy-cta-heading">
              <div>
                <h2 id="privacy-cta-heading">Questions about your data?</h2>
                <p>To exercise any of your rights, contact us at info@acr.gr.</p>
              </div>
              <div className="privacy-cta-actions">
                <Link className="button button-primary" to="/contact">
                  Contact Us <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link className="button button-outline" to="/conditions">
                  Rental Conditions
                </Link>
              </div>
            </section>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export default PrivacyPolicyPage
