import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { aboutPage } from '../../data/aboutPage.js'
import { Reveal } from '../Shared.jsx'

function TeamBanner() {
  return (
    <Reveal className="about-team-reveal">
      <section className="about-team-banner" aria-labelledby="about-team-heading">
        <div className="about-team-copy">
          <h2 id="about-team-heading">{aboutPage.teamBanner.heading}</h2>
          <p>{aboutPage.teamBanner.text}</p>
        </div>
        <div className="about-team-actions">
          <Link className="button button-primary" to="/quote">
            {aboutPage.teamBanner.quoteLabel} <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link className="button button-outline" to="/contact">
            {aboutPage.teamBanner.contactLabel}
          </Link>
        </div>
      </section>
    </Reveal>
  )
}

export default TeamBanner
