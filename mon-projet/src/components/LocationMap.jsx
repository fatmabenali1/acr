import { MapPin } from 'lucide-react'
import { Reveal } from './Shared.jsx'

function LocationMap({ name, mapQuery, zoom }) {
  const encodedQuery = encodeURIComponent(mapQuery)
  const embedUrl = `https://www.google.com/maps?q=${encodedQuery}&hl=en&z=${zoom}&output=embed`
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}&hl=en`

  return (
    <Reveal className="location-map-reveal">
      <section className="location-map-card" aria-label={`Map for ${name}`}>
        <div className="location-map-header">
          <div className="location-map-title">
            <MapPin size={16} aria-hidden="true" />
            <span>Find us on the map</span>
          </div>
          <a
            className="button button-outline location-map-open"
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${name} in Google Maps in a new tab`}
          >
            Open in Google Maps <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="location-map-frame">
          <iframe
            src={embedUrl}
            title={`Map of ${name}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </Reveal>
  )
}

export default LocationMap
