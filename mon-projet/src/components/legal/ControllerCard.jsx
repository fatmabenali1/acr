import { Building2, Mail, MapPin, Phone } from 'lucide-react'

function ControllerCard() {
  return (
    <section className="policy-controller-card" aria-labelledby="policy-controller-heading">
      <div className="policy-controller-title">
        <Building2 size={22} strokeWidth={1.6} aria-hidden="true" />
        <h2 id="policy-controller-heading">
          KGH TOURISM CORPORATION LIMITED (Athens Car Rental ACR) — Data Controller
        </h2>
      </div>
      <ul className="policy-controller-details">
        <li>
          <MapPin size={17} strokeWidth={1.6} aria-hidden="true" />
          <span>Koropi, Attica, 3rd Km Markopoulou-Paianias Avenue</span>
        </li>
        <li>
          <Phone size={17} strokeWidth={1.6} aria-hidden="true" />
          <a href="tel:+302106022220">+30 2106022220</a>
        </li>
        <li>
          <Mail size={17} strokeWidth={1.6} aria-hidden="true" />
          <a href="mailto:info@acr.gr">info@acr.gr</a>
        </li>
      </ul>
    </section>
  )
}

export default ControllerCard
