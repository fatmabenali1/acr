import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { locations } from '../../data/locations.js'
import { fleet } from '../../data/fleet.js'

function QuoteSuccess({ data, onReset }) {
  const pickupName = locations.find((location) => location.name === data.pickupLocation)?.name ?? data.pickupLocation
  const dropoffName = locations.find((location) => location.name === data.dropoffLocation)?.name ?? data.dropoffLocation
  const vehicleName = fleet.find((vehicle) => vehicle.id === data.vehicleCategory)?.name ?? data.vehicleCategory
  const extras = [
    data.extras.gps ? 'GPS system' : null,
    data.extras.babySeat ? 'Baby seat' : null,
    data.extras.boosterSeat ? 'Booster seat' : null,
  ].filter(Boolean)
  return (
    <section className="quote-success-card" aria-labelledby="quote-success-heading" aria-live="polite">
      <CheckCircle2 size={54} strokeWidth={1.5} aria-hidden="true" />
      <h2 id="quote-success-heading">Request sent.</h2>
      <p className="quote-success-message">
        Your reservation number is <strong>{data.reservationNumber}</strong>. A confirmation email has been sent to your address.
      </p>
      <dl className="quote-success-recap">
        {data.reservationNumber && <div><dt>Reservation number</dt><dd>{data.reservationNumber}</dd></div>}
        <div><dt>Pick-up</dt><dd>{pickupName} · {data.pickupDate} at {data.pickupTime}</dd></div>
        <div><dt>Drop-off</dt><dd>{dropoffName} · {data.returnDate} at {data.returnTime}</dd></div>
        <div><dt>Vehicle</dt><dd>{vehicleName}</dd></div>
        {extras.length > 0 && <div><dt>Extras</dt><dd>{extras.join(', ')}</dd></div>}
      </dl>
      <div className="quote-success-actions">
        <Link className="button button-outline" to="/">Back to home</Link>
        <button className="button button-primary" type="button" onClick={onReset}>
          Send another request
        </button>
      </div>
    </section>
  )
}

export default QuoteSuccess
