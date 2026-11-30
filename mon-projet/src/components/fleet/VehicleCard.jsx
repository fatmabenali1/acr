import { ArrowRight, Settings2, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

function VehicleCard({ vehicle }) {
  return (
    <article className="fleet-card">
      <Link
        className="fleet-card-image"
        to={`/fleet/${vehicle.id}`}
        aria-label={`View ${vehicle.name} details`}
      >
        <img src={vehicle.image} alt={`${vehicle.name} rental car`} loading="lazy" />
      </Link>
      <div className="fleet-card-body">
        <div className="fleet-card-title-row">
          <div>
            <h2>{vehicle.name}</h2>
            <p>{vehicle.subtitle}</p>
          </div>
          <span className="fleet-card-group">{vehicle.group}</span>
        </div>
        <ul className="fleet-card-badges" aria-label={`${vehicle.name} highlights`}>
          <li><Settings2 size={14} aria-hidden="true" /> {vehicle.gear}</li>
          {vehicle.seats && <li><Users size={14} aria-hidden="true" /> {vehicle.seats} seats</li>}
          {vehicle.deposit && <li><ShieldCheck size={14} aria-hidden="true" /> Deposit €{vehicle.deposit}</li>}
        </ul>
        <p className="fleet-card-rate">Rates on request</p>
        <div className="fleet-card-actions">
          <Link className="fleet-details-link" to={`/fleet/${vehicle.id}`}>
            View details <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link className="fleet-reserve-link" to={`/quote?category=${vehicle.id}`}>
            Reserve
          </Link>
        </div>
      </div>
    </article>
  )
}

export default VehicleCard
