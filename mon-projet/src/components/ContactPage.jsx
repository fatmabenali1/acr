import { contactInfo } from '../data/contact.js'
import ContactInfo from './ContactInfo.jsx'
import { Reveal, SectionTitle } from './Shared.jsx'

function ContactPage() {
  return (
    <section className="contact-page section-pad" aria-labelledby="contact-page-heading">
      <Reveal className="shell">
        <SectionTitle
          id="contact-page-heading"
          eyebrow="Get in touch"
          className="contact-heading"
        >
          Contact information<span className="accent">.</span>
        </SectionTitle>

        <div className="contact-layout">
          <div className="contact-map-card">
            <iframe
              src={contactInfo.mapEmbed}
              title="Athens Car Rental - ACR location map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <ContactInfo showMapButton />
        </div>
      </Reveal>
    </section>
  )
}

export default ContactPage
