import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import FleetFilter from '../components/fleet/FleetFilter.jsx'
import VehicleCard from '../components/fleet/VehicleCard.jsx'
import { Reveal, SectionTitle } from '../components/Shared.jsx'
import { fleet } from '../data/fleet.js'

function FleetPage() {
  const [activeGroup, setActiveGroup] = useState('All')
  const visibleVehicles = activeGroup === 'All'
    ? fleet
    : fleet.filter((vehicle) => vehicle.group === activeGroup)

  return (
    <section className="fleet-page" aria-labelledby="fleet-heading">
      <div className="fleet-shell">
        <Reveal className="fleet-intro">
          <SectionTitle id="fleet-heading" eyebrow="Pricelist & fleet" className="fleet-heading">
            Our fleet<span className="accent">.</span>
          </SectionTitle>
          <p>Choose from our wide range of well-maintained vehicles. Our rates are in Euro, all inclusive and with no hidden extras.</p>
        </Reveal>

        <FleetFilter
          activeGroup={activeGroup}
          onChange={setActiveGroup}
          counts={visibleVehicles.length}
        />

        <ul key={activeGroup} className="fleet-grid" aria-label="Available vehicle categories">
          {visibleVehicles.map((vehicle, index) => (
            <li key={vehicle.id}>
              <Reveal className="fleet-card-reveal" delay={(index % 3) * 55}>
                <VehicleCard vehicle={vehicle} />
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="fleet-cta-reveal">
          <section className="fleet-cta" aria-labelledby="fleet-cta-heading">
            <div>
              <h2 id="fleet-cta-heading">Not sure which car to choose?</h2>
              <p>Tell us about your trip and we will recommend the best vehicle for you.</p>
            </div>
            <Link className="button button-primary" to="/quote">
              Request a Quote <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        </Reveal>

        <p className="fleet-rates-note">
          All rates include civil liability and third party liability insurance, full insurance C.D.W. (with relevant deductible), theft and fire insurance, free additional drivers, 24 hrs road assistance, and 24% VAT.
        </p>
      </div>
    </section>
  )
}

export default FleetPage
