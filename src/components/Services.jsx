import { CloudRain, Grid2x2, Phone, ShieldCheck, SolarPanel, Sun, Tag } from 'lucide-react'
import { business, telHref } from '../data/business'
import { presetRequest } from '../lib/request'

// keyed by the service ids in business.js
const ICONS = { solar: SolarPanel, fields: Sun, guards: ShieldCheck, gutters: CloudRain, windows: Grid2x2 }

// The services laid out like a solar panel: one cell per service, the specialty in the big cell.
export default function Services() {
  return (
    <section id="services" className="section services">
      <div className="container">
        <div className="section-head">
          <h2>Solar panels, gutters and windows.</h2>
          <p>
            Solar cleaning is the specialty. {business.owner} also installs gutter guards, cleans out
            gutters and washes windows inside and out.
          </p>
        </div>

        <ul className="service-panel">
          {business.services.map((s) => {
            const Icon = ICONS[s.id] || SolarPanel
            return (
              <li key={s.id} className="cell service">
                <Icon className="service-icon" size={30} strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                  {s.id === 'solar' && <a className="service-link" href="#clean">How we clean them</a>}
                </div>
              </li>
            )
          })}
        </ul>

        <div className="quote-band">
          <span className="quote-mark" aria-hidden="true"><Tag size={24} /></span>
          <div className="quote-copy">
            <h3>Quotes are free.</h3>
            <p>{business.owner} comes out, looks over what you need and gives you a price before any work is booked.</p>
          </div>
          <div className="quote-actions">
            <a className="btn btn-primary" href="#book" onClick={() => presetRequest({ type: 'quote' })}>Get a free quote</a>
            {business.phone && (
              <a className="btn btn-quiet" href={telHref(business.phone)}>
                <Phone size={18} aria-hidden="true" /> {business.phone}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
