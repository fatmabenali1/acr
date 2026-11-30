import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { galleryContent } from '../data/gallery.js'
import { Reveal, SectionTitle } from './Shared.jsx'

function Gallery() {
  const [footerLead, footerTail] = galleryContent.footerRight.split(' — ')

  return (
    <section className="gallery-section section-pad" id="gallery" aria-labelledby="gallery-heading">
      <div className="shell">
        <Reveal className="gallery-header">
          <SectionTitle id="gallery-heading" eyebrow={galleryContent.label}>
            {galleryContent.heading.replace(/\.$/, '')}<span className="accent">.</span>
          </SectionTitle>
          <Link className="text-link" to={galleryContent.linkTo}>
            {galleryContent.linkText}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
        <div className="gallery-grid" id="gallery-grid">
          {galleryContent.cards.map((card, index) => (
            <Reveal key={card.id} delay={index * 55} className={`gallery-tile ${card.className || ''}`}>
              <Link to={card.to} aria-label={`${card.title} – view our fleet`}>
                <img src={card.image} alt={card.alt} loading="lazy" />
                <span className="gallery-overlay" />
                <span className="gallery-caption"><span>{card.tag}</span><b>{card.title}</b></span>
                <ArrowUpRight className="gallery-arrow" size={19} aria-hidden="true" />
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="gallery-bottom">
          <span>{galleryContent.footerLeft}</span>
          <span>{footerLead} <i>—</i> {footerTail}</span>
        </div>
      </div>
    </section>
  )
}

export default Gallery
