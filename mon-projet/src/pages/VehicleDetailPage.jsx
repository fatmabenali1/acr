import {
  ArrowRight,
  Disc3,
  DoorOpen,
  Fuel,
  Luggage,
  Settings2,
  ShieldCheck,
  Snowflake,
  Users,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Reveal, SectionTitle } from '../components/Shared.jsx'
import SpecRow from '../components/fleet/SpecRow.jsx'
import RatesIncluded from '../components/quote/RatesIncluded.jsx'
import { fleet, includedRates } from '../data/fleet.js'

const specIcons = {
  Seats: Users,
  'Air Bag': ShieldCheck,
  Luggage,
  'Fuel Type': Fuel,
  Doors: DoorOpen,
  'CD Player': Disc3,
  ABS: ShieldCheck,
  'A/C': Snowflake,
  Gear: Settings2,
  'Security deposit': ShieldCheck,
}

function VehicleDetailPage() {
  const { id } = useParams()
  const vehicle = fleet.find((item) => item.id === id)

  if (!vehicle) {
    return (
      <section className="fleet-page" aria-labelledby="vehicle-not-found-heading">
        <div className="fleet-shell">
          <Reveal className="vehicle-not-found">
            <h1 id="vehicle-not-found-heading">Vehicle not found</h1>
            <Link className="button button-primary" to="/fleet">Back to fleet</Link>
          </Reveal>
        </div>
      </section>
    )
  }

  const specs = Object.entries(vehicle.specs)

  return (
    <section className="fleet-page vehicle-detail-page" aria-labelledby="vehicle-heading">
      <div className="fleet-shell">
        <Reveal className="vehicle-detail-intro">
          <Link className="fleet-back-link" to="/fleet">
            <span aria-hidden="true">←</span> Back to fleet
          </Link>
          <SectionTitle id="vehicle-heading" eyebrow="Vehicle" className="fleet-heading">
            {vehicle.name}<span className="accent">.</span>
          </SectionTitle>
        </Reveal>

        <div className="vehicle-detail-grid">
          <Reveal className="vehicle-detail-image">
            <img src={vehicle.image} alt={`${vehicle.name} rental car`} />
          </Reveal>
          <div className="vehicle-detail-content">
            <Reveal>
              <p className="vehicle-description">{vehicle.description}</p>
            </Reveal>
            <Reveal delay={60}>
              <section className="fleet-info-card" aria-labelledby="vehicle-specifications-heading">
                <h2 id="vehicle-specifications-heading">Specifications</h2>
                <dl className="fleet-spec-grid">
                  {specs.map(([label, value]) => {
                    const Icon = specIcons[label]
                    return <SpecRow key={label} icon={Icon} label={label} value={value} />
                  })}
                </dl>
              </section>
            </Reveal>
            <Reveal delay={100}>
              <RatesIncluded
                className="fleet-info-card fleet-detail-rates"
                headingId="vehicle-rates-heading"
                items={includedRates}
              />
            </Reveal>
            <Reveal delay={140} className="vehicle-detail-actions-reveal">
              <div className="vehicle-detail-actions">
                <Link className="button button-primary" to={`/quote?category=${vehicle.id}`}>
                  Reserve This Vehicle <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link className="button button-outline" to="/contact">Contact Us</Link>
              </div>
            </Reveal>
          </div>
        </div>

        <section className="fleet-other-section" aria-labelledby="other-fleet-heading">
          <h2 id="other-fleet-heading">Other fleet options</h2>
          <ul className="fleet-other-list">
            {fleet.filter((item) => item.id !== vehicle.id).map((item) => (
              <li key={item.id}>
                <Link className="fleet-other-card" to={`/fleet/${item.id}`}>
                  <img src={item.image} alt="" loading="lazy" />
                  <span>{item.name}</span>
                  <span className="fleet-other-view">View <ArrowRight size={13} aria-hidden="true" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  )
}

export default VehicleDetailPage
