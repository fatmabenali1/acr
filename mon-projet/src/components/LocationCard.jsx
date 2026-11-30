import { MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from './Shared.jsx'

function LocationCard({ location, index }) {
  const phoneHref = `tel:${location.phone.replace(/[^\d+]/g, '')}`
  const headingId = `location-${index}-heading`

  return (
    <li className="location-list-item">
      <Reveal className="location-reveal" delay={index * 70}>
        <article className="location-card" aria-labelledby={headingId}>
          <div className="location-card-heading">
            <MapPin size={20} aria-hidden="true" />
            <h2 id={headingId}>{location.name}</h2>
          </div>
          <p className="location-city">{location.city}</p>
          <div className="location-phone">
            <Phone size={17} aria-hidden="true" />
            <a href={phoneHref} aria-label={`Call ${location.name} at ${location.phone}`}>
              {location.phone}
            </a>
          </div>
          <Link
            className="location-read-more"
            to={`/locations/${location.slug}`}
            aria-label={`Read more about ${location.name}`}
          >
            Read more <span aria-hidden="true">→</span>
          </Link>
        </article>
      </Reveal>
    </li>
  )
}

export default LocationCard
