import { useMemo, useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { faqItems } from '../data/faq.js'
import FaqItem from './FaqItem.jsx'
import { Reveal, SectionTitle } from './Shared.jsx'

function FaqPage() {
  const [query, setQuery] = useState('')
  const [openItems, setOpenItems] = useState(() => new Set())

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return faqItems

    return faqItems.filter((item) => {
      const answerText = item.answer
        .map((block) => block.type === 'bullets' ? block.items.join(' ') : block.text)
        .join(' ')
      return `${item.question} ${answerText}`.toLowerCase().includes(normalizedQuery)
    })
  }, [query])

  const allFilteredOpen = filteredItems.length > 0 &&
    filteredItems.every((item) => openItems.has(faqItems.indexOf(item)))

  const toggleItem = (index) => {
    setOpenItems((current) => {
      const next = new Set(current)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  const toggleAll = () => {
    setOpenItems((current) => {
      const next = new Set(current)
      if (allFilteredOpen) {
        filteredItems.forEach((item) => next.delete(faqItems.indexOf(item)))
      } else {
        filteredItems.forEach((item) => next.add(faqItems.indexOf(item)))
      }
      return next
    })
  }

  return (
    <section className="faq-page section-pad" aria-labelledby="faq-heading">
      <Reveal className="shell">
        <SectionTitle
          id="faq-heading"
          eyebrow="Help center"
          className="faq-heading"
        >
          Frequently asked questions<span className="accent">.</span>
        </SectionTitle>
        <p className="faq-intro">Everything you need to know about renting a car with ACR Car Rental.</p>

        <div className="faq-toolbar">
          <label className="faq-search" htmlFor="faq-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search frequently asked questions</span>
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search questions"
            />
          </label>
          {filteredItems.length > 0 && (
            <button type="button" className="faq-expand-button" onClick={toggleAll}>
              {allFilteredOpen ? 'Collapse all' : 'Expand all'}
            </button>
          )}
        </div>

        <div className="faq-list">
          {filteredItems.length > 0 ? filteredItems.map((item) => {
            const index = faqItems.indexOf(item)
            return (
              <FaqItem
                key={item.question}
                item={item}
                index={index}
                open={openItems.has(index)}
                onToggle={() => toggleItem(index)}
              />
            )
          }) : (
            <p className="faq-no-results" role="status">No results</p>
          )}
        </div>

        <div className="faq-cta">
          <div>
            <span>Still have questions?</span>
            <p>Our team is here to help 24/7.</p>
          </div>
          <div className="faq-cta-actions">
            <Link className="button button-primary" to="/contact">
              Contact Us <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="button button-outline" to="/quote">
              Request a Quote
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default FaqPage
