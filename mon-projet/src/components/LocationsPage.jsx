import { locations } from '../data/locations.js'
import LocationCard from './LocationCard.jsx'
import { Reveal, SectionTitle } from './Shared.jsx'

function LocationsPage() {
  return (
    <section className="locations-page section-pad" aria-labelledby="locations-heading">
      <div className="shell">
        <Reveal className="locations-intro">
          <SectionTitle
            id="locations-heading"
            eyebrow="Where to find us"
            className="locations-heading"
          >
            Our locations<span className="accent">.</span>
          </SectionTitle>
          <p className="locations-description">
            Pick-up and drop-off points across Athens and Greece. Call us to arrange your delivery.
          </p>
        </Reveal>

        <ul className="locations-grid" aria-label="Locations and phone numbers">
          {locations.map((location, index) => (
            <LocationCard key={location.name} location={location} index={index} />
          ))}
        </ul>
      </div>
    </section>
  )
}

export default LocationsPage
