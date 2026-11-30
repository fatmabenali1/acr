import { useState } from 'react'
import {
  ArrowRight,
  Calendar,
  Clock,
  IdCard,
  Percent,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { conditionArticles } from '../data/conditions.js'
import ConditionItem from '../components/ConditionItem.jsx'
import GlanceCard from '../components/GlanceCard.jsx'
import PdfCard from '../components/PdfCard.jsx'
import { Reveal, SectionTitle } from '../components/Shared.jsx'

const englishPdf = 'https://www.athens-carrental.com/images/ACR%20Car%20Rental%20Terms.pdf'
const greekPdf = encodeURI('https://www.athens-carrental.com/images/ACR Όροι Ενοικίασης Αυτοκινήτου.pdf')

const glanceItems = [
  { value: '23 / 25', label: 'Minimum driver age', icon: Calendar },
  { value: '1 year', label: 'Minimum license seniority', icon: IdCard },
  { value: '24 h', label: 'Minimum rental time', icon: Clock },
  { value: '24%', label: 'VAT included in all charges', icon: Percent },
  { value: 'From €800', label: 'Security deposit', icon: Wallet },
  { value: '€1,220,000', label: 'Third-party insurance cover', icon: ShieldCheck },
]

function RentalConditionsPage() {
  const [openItems, setOpenItems] = useState(() => new Set())
  const allOpen = conditionArticles.every((item) => openItems.has(item.number))

  const toggleItem = (number) => {
    setOpenItems((current) => {
      const next = new Set(current)
      if (next.has(number)) next.delete(number)
      else next.add(number)
      return next
    })
  }

  const toggleAll = () => {
    setOpenItems(allOpen
      ? new Set()
      : new Set(conditionArticles.map((item) => item.number)))
  }

  return (
    <section className="rental-conditions-page section-pad" aria-labelledby="conditions-heading">
      <div className="conditions-shell">
        <Reveal className="conditions-intro">
          <SectionTitle
            id="conditions-heading"
            eyebrow="Legal"
            className="conditions-heading"
          >
            Rental conditions<span className="accent">.</span>
          </SectionTitle>
          <p>
            Please read our rental terms carefully before booking. Select your preferred language to preview or download the full Terms and Conditions PDF.
          </p>
        </Reveal>

        <ul className="conditions-pdf-grid" aria-label="Rental terms PDF downloads">
          <li>
            <Reveal className="conditions-card-reveal">
              <PdfCard language="English" href={englishPdf} />
            </Reveal>
          </li>
          <li>
            <Reveal className="conditions-card-reveal" delay={70}>
              <PdfCard language="Greek" href={greekPdf} />
            </Reveal>
          </li>
        </ul>

        <section className="conditions-glance-section" aria-labelledby="conditions-glance-heading">
          <h2 id="conditions-glance-heading" className="conditions-section-heading">At a glance</h2>
          <ul className="conditions-glance-grid" aria-label="Rental conditions summary">
            {glanceItems.map((item, index) => (
              <GlanceCard key={item.label} item={item} index={index} />
            ))}
          </ul>
        </section>

        <section className="conditions-articles" aria-label="Rental conditions articles">
          <div className="conditions-accordion-toolbar">
            <button
              type="button"
              className="faq-expand-button"
              onClick={toggleAll}
              aria-expanded={allOpen}
            >
              {allOpen ? 'Collapse all' : 'Expand all'}
            </button>
          </div>
          <div className="conditions-accordion">
            {conditionArticles.map((item, index) => (
              <Reveal
                key={item.number}
                className="conditions-article-reveal"
                delay={index * 35}
              >
                <ConditionItem
                  item={item}
                  open={openItems.has(item.number)}
                  onToggle={() => toggleItem(item.number)}
                />
              </Reveal>
            ))}
          </div>
        </section>

        <p className="conditions-note">
          This page is a summary. The full and legally binding text is available in the PDF above. The Lessor is KGH Tourism Corporation Limited, owner of the trademark Athens Car Rental ACR.
        </p>

        <section className="conditions-cta" aria-labelledby="conditions-cta-heading">
          <div>
            <h2 id="conditions-cta-heading">Questions about our conditions?</h2>
            <p>Our team is here to help.</p>
          </div>
          <div className="conditions-cta-actions">
            <Link className="button button-primary" to="/contact">
              Contact Us <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="button button-outline" to="/faq">
              Read the FAQ
            </Link>
          </div>
        </section>
      </div>
    </section>
  )
}

export default RentalConditionsPage
