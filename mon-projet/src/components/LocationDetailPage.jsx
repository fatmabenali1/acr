import { MapPin, Phone } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { locations } from '../data/locations.js'
import { Reveal, SectionTitle } from './Shared.jsx'
import LocationMap from './LocationMap.jsx'

function LocationDetailPage() {
  const { slug } = useParams()
  const location = locations.find((item) => item.slug === slug)

  if (!location) {
    return (
      <section className="locations-page section-pad" aria-labelledby="location-not-found-heading">
        <Reveal className="shell location-not-found">
          <h1 id="location-not-found-heading">Location not found</h1>
          <Link className="button button-primary" to="/locations">
            Back to locations
          </Link>
        </Reveal>
      </section>
    )
  }

  const phoneHref = `tel:${location.phone.replace(/[^\d+]/g, '')}`

  return (
    <section className="locations-page location-detail-page section-pad" aria-labelledby="location-detail-heading">
      <div className="shell location-detail-shell">
        <Reveal className="location-detail-content">
          <Link className="location-back-link" to="/locations" aria-label="Back to all locations">
            <span aria-hidden="true">←</span> Back to locations
          </Link>

          <SectionTitle
            id="location-detail-heading"
            eyebrow="Location"
            className="location-detail-heading"
          >
            {location.name}<span className="accent">.</span>
          </SectionTitle>

          <div className="location-detail-grid">
            <div className="location-detail-main">
              <address className="location-detail-info" aria-label={`${location.name} contact information`}>
                <div className="location-detail-row">
                  <MapPin size={20} aria-hidden="true" />
                  <p>{location.city}</p>
                </div>
                <div className="location-detail-row">
                  <Phone size={19} aria-hidden="true" />
                  <a href={phoneHref} aria-label={`Call ${location.name} at ${location.phone}`}>
                    {location.phone}
                  </a>
                </div>
              </address>

              <p className="location-detail-description">{location.description}</p>

              <div className="location-detail-actions" aria-label="Location actions">
                <Link className="button button-primary" to="/quote">
                  Request a Quote <span aria-hidden="true">→</span>
                </Link>
                <Link className="button button-outline" to="/contact">
                  Contact Us
                </Link>
              </div>
            </div>

            <LocationMap
              name={location.name}
              mapQuery={location.mapQuery}
              zoom={location.zoom}
            />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default LocationDetailPage
