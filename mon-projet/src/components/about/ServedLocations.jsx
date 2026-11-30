import { ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { aboutPage } from '../../data/aboutPage.js'
import { Reveal, SectionTitle } from '../Shared.jsx'

function ServedLocations() {
  return (
    <section className="about-served" aria-labelledby="about-served-heading">
      <Reveal className="about-section-heading">
        <SectionTitle id="about-served-heading">
          {aboutPage.locationsHeading.slice(0, -1)}<span className="accent">.</span>
        </SectionTitle>
      </Reveal>
      <ul className="about-served-grid" aria-label="Areas served">
        {aboutPage.locations.map((location, index) => (
          <li key={location}>
            <Reveal className="about-served-reveal" delay={index * 55}>
              <Link
                className="about-served-card"
                to="/locations"
                aria-label={`View locations: ${location}`}
              >
                <span className="about-served-card-top">
                  <MapPin size={19} strokeWidth={1.5} aria-hidden="true" />
                  <span>{String(index + 1).padStart(2, '0')}</span>
                </span>
                <span className="about-served-name">{location}</span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
      <Reveal className="about-served-link-reveal">
        <Link className="text-link" to="/locations">
          {aboutPage.seeLocationsLabel} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </Reveal>
    </section>
  )
}

export default ServedLocations
