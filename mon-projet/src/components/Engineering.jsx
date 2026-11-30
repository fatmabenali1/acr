import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { services } from '../data/services.js'
import { Reveal, SectionTitle } from './Shared.jsx'

function Engineering() {
  return (
    <section className="engineering-section section-pad" id="engineering" aria-labelledby="engineering-heading">
      <div className="shell engineering-layout">
        <Reveal className="engineering-copy">
          <SectionTitle id="engineering-heading" eyebrow="Service, without apology">Rental without compromise<span className="accent">.</span></SectionTitle>
          <p>Every detail of your rental is covered. Fully insured, delivered to your door and priced all-inclusive, so you can focus on the road ahead.</p>
          <Link className="button button-outline" to="/fleet">Explore our fleet <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <div className="engineering-footnote"><span>01 / 04</span><span>BUILT FOR YOUR TRIP</span></div>
        </Reveal>
        <Reveal className="engineering-visual" delay={120}>
          <img
            src="https://images.unsplash.com/photo-1614200187524-dc4b892acf16?auto=format&fit=crop&w=1500&q=85"
            alt="Technical close-up of a dark performance car's sculpted bodywork"
            loading="lazy"
          />
          <div className="visual-wash" />
          <span className="blueprint-label">ACR / SERVICES OVERVIEW / 001</span>
          {services.map(({ title, text, icon: Icon, position }) => (
            <div className={`system-callout ${position}`} key={title}>
              <span className="callout-line" />
              <span className="callout-icon"><Icon size={15} aria-hidden="true" /></span>
              <span className="callout-copy"><b>{title}</b><small>{text}</small></span>
            </div>
          ))}
          <span className="visual-crosshair crosshair-a" aria-hidden="true">+</span>
          <span className="visual-crosshair crosshair-b" aria-hidden="true">+</span>
        </Reveal>
      </div>
    </section>
  )
}

export default Engineering
