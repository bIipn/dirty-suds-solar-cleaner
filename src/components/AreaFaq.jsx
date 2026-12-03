import { MapPin } from 'lucide-react'
import { business } from '../data/business'

const FAQ = [
  {
    q: 'How much does it cost?',
    a: 'It depends on the job: how many panels and how they’re mounted, how much gutter, how many windows. Quotes are free. Brandon can come out, take a look and give you a price before anything is booked.',
  },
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
    a: 'Not all the way. Rain rinses off some dust and pollen, but it leaves a film behind when it dries and barely touches bird droppings or tree sap.',
  },
  {
    q: 'What else do you do?',
    a: 'Gutter guard installs, gutter cleaning, and window washing inside and out. Solar fields and bigger ground-mount arrays too. Pick everything you need in the request form.',
  },
  {
    q: 'Do you install gutter guards?',
    a: 'Yes. Ask for a free quote and Brandon will come out, look at your gutters and roofline, and give you a price.',
  },
  {
    q: 'Can I just clean them myself?',
    a: 'You can, but most panels sit on a roof, and wet glass on a pitched roof is where people get hurt. If you do it yourself, check your panel maker’s cleaning guidance first: the wrong cleaner or tool can void a warranty.',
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
