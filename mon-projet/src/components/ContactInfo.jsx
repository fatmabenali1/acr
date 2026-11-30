import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import { contactInfo } from '../data/contact.js'

function ContactInfo({ showMapButton = false }) {
  return (
    <address className="contact-info-card" aria-label="ACR contact information">
      <h3>{contactInfo.name}</h3>

      <div className="contact-row">
        <MapPin size={20} aria-hidden="true" />
        <div>
          <span>Address</span>
          <p>{contactInfo.address}</p>
        </div>
      </div>

      <div className="contact-row">
        <Phone size={20} aria-hidden="true" />
        <div>
          <span>Tel</span>
          <p className="contact-phone-list">
            {contactInfo.phones.map((phone) => (
              <a key={phone} href={`tel:${phone.replaceAll(' ', '')}`}>
                {phone}
              </a>
            ))}
          </p>
        </div>
      </div>

      <div className="contact-row">
        <Mail size={20} aria-hidden="true" />
        <div>
          <span>E-mail</span>
          <p><a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a></p>
        </div>
      </div>

      {showMapButton && (
        <a
          className="button button-outline contact-map-link"
          href={contactInfo.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Athens Car Rental - ACR in Google Maps"
        >
          Open in Google Maps <ArrowRight size={17} aria-hidden="true" />
        </a>
      )}
    </address>
  )
}

export default ContactInfo
