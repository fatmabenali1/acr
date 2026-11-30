import { ArrowRight, Quote, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { homeReviewSlugs, reviews } from '../data/reviews.js'
import { Reveal } from './Shared.jsx'

function Testimonial() {
  return (
    <section className="testimonial-section section-pad" id="about" aria-label="Driver testimonial and customer reviews">
      <div className="shell testimonial-layout">
        <Reveal className="quote-card">
          <Quote className="quote-mark" size={28} fill="currentColor" aria-hidden="true" />
          <blockquote>“It doesn’t just change the way you drive. It changes what you thought a car could do.”</blockquote>
          <div className="driver">
            <div className="driver-avatar" aria-hidden="true">EL</div>
            <div><b>Elena Laurent</b><span>GT-R DEVELOPMENT DRIVER</span></div>
            <span className="driver-number">01 / 03</span>
          </div>
        </Reveal>
        <Reveal className="partners-panel" delay={100}>
          <span className="eyebrow">Customer reviews</span>
          <h2>Proven on the road<span className="accent">.</span></h2>
          <div className="partner-grid">
            {homeReviewSlugs.map((slug) => {
              const platform = reviews[slug]
              return (
                <Link
                  className="partner"
                  key={platform.slug}
                  to={`/reviews/${platform.slug}`}
                  aria-label={`See ${platform.name} reviews`}
                >
                  <b>{platform.name}</b>
                  <span>{platform.caption}</span>
                  <strong><Star size={11} fill="currentColor" aria-hidden="true" /> {platform.rating}</strong>
                  <ArrowRight className="partner-arrow" size={14} aria-hidden="true" />
                </Link>
              )
            })}
          </div>
          <Link className="partner-more-link" to="/reviews">
            Customer Reviews <ArrowRight size={13} aria-hidden="true" />
          </Link>
          <span className="partner-foot">REAL REVIEWS. REAL DRIVERS.</span>
        </Reveal>
      </div>
    </section>
  )
}

export default Testimonial
