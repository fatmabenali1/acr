import { Check } from 'lucide-react'
import { includedRates } from '../../data/quote.js'

function RatesIncluded({
  className = 'quote-sidebar-card',
  headingId = 'quote-rates-heading',
  items = includedRates,
}) {
  return (
    <section className={className} aria-labelledby={headingId}>
      <h2 id={headingId}>Our rates include</h2>
      <ul className="quote-included-list">
        {items.map((item) => (
          <li key={item}>
            <Check size={16} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default RatesIncluded
