import { ArrowRight, Mail, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'

const phones = ['+30 210 6022220', '+30 210 6624887']

function HelpCard() {
  return (
    <section className="quote-sidebar-card quote-help-card" aria-labelledby="quote-help-heading">
      <h2 id="quote-help-heading">Need help?</h2>
      <ul className="quote-help-list">
        {phones.map((phone) => (
          <li key={phone}>
            <Phone size={16} aria-hidden="true" />
            <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
          </li>
        ))}
        <li>
          <Mail size={16} aria-hidden="true" />
          <a href="mailto:info@acr.gr">info@acr.gr</a>
        </li>
      </ul>
      <div className="quote-help-links">
        <Link to="/faq">Read the FAQ <ArrowRight size={14} aria-hidden="true" /></Link>
        <Link to="/conditions">Rental Conditions <ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
    </section>
  )
}

export default HelpCard
