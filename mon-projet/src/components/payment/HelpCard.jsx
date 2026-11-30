import { Mail, Phone } from 'lucide-react'

const phones = ['+30 210 6022220', '+30 210 6624887']

function HelpCard() {
  return (
    <section className="payment-info-card" aria-labelledby="payment-help-heading">
      <h2 id="payment-help-heading">Need Help?</h2>
      <ul className="payment-help-list">
        {phones.map((phone) => (
          <li key={phone}>
            <Phone size={15} aria-hidden="true" />
            <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
          </li>
        ))}
        <li>
          <Mail size={15} aria-hidden="true" />
          <a href="mailto:info@acr.gr">info@acr.gr</a>
        </li>
      </ul>
    </section>
  )
}

export default HelpCard
