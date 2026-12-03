import { MapPin } from 'lucide-react'
import { business } from '../data/business'

const FAQ = [
  {
    q: 'Do you use soap?',
    a: 'No. Despite the name, there are no suds on your panels: no soap and no chemicals. Just reverse osmosis and deionized water, checked with a TDS meter before every job.',
  },
  {
    q: 'How often should solar panels be cleaned?',
    a: 'Most homes do well with a cleaning once or twice a year. Panels near dirt roads, farms, oaks and pines, or downwind of a fire, get dirty faster and may need it more often.',
  },
  {
    q: 'Won’t the rain clean them?',
    a: 'Not all the way. Rain loosens some dust, but it leaves a film behind when it dries and barely touches bird droppings or tree sap.',
  },
  {
    q: 'What else do you clean?',
    a: 'Solar fields and bigger ground-mount arrays, gutters, and outside windows. Put it in the notes of your booking request.',
  },
  {
    q: 'Can I just clean them myself?',
    a: 'You can, but most panels sit on a roof, and wet glass on a pitched roof is where people get hurt. If you do it yourself, check your panel maker’s cleaning guidance first.',
  },
  {
    q: 'How much does a cleaning cost?',
    a: 'It depends on how many panels you have and how they’re mounted. Send a booking request with your panel count and we’ll get back to you with a price before anything is scheduled.',
  },
]

export default function AreaFaq() {
  return (
    <section id="faq" className="section area-faq">
      <div className="container area-faq-grid">
        <div className="area">
          <h2>Where we work</h2>
          <p>Locally owned in {business.baseTown} and working across Amador and El Dorado County.</p>
          <ul className="towns">
            {business.serviceArea.map((t) => (
              <li key={t} className="cell"><MapPin size={16} aria-hidden="true" /> {t}</li>
            ))}
          </ul>
          <p className="area-note">Somewhere nearby that isn’t listed? Send a request anyway and ask.</p>
        </div>
        <div className="faq">
          <h2>Questions people ask</h2>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
