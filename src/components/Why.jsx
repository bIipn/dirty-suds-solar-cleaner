import { BadgeCheck, Eye, Smartphone, ThermometerSun } from 'lucide-react'
import WipePanel from './WipePanel'

// Every number and claim here traces to one of these. Keep it that way.
const SOURCES = {
  aurora: ['Aurora Solar', 'https://www.aurorasolar.com/home-solar/blog/solar-101/solar-panel-cleaning-guide'],
  nrel: ['NREL', 'https://nrel.gov/news/program/2023/nrel-research-finds-rain-not-enough-to-wash-pollen-from-solar-panels.html'],
  pvmag: ['pv magazine', 'https://www.pv-magazine-australia.com/2026/11/25/rainfall-alone-cannot-eliminate-bird-dropping-soiling-on-solar-panels-study-finds/'],
}

const REASONS = [
  {
    icon: ThermometerSun,
    title: 'Droppings can cause hot spots.',
    text: 'A dropping that blocks part of a panel can make that spot overheat, and that heat wears the panel down over time.',
    sources: ['aurora'],
  },
  {
    icon: BadgeCheck,
    title: 'Your warranty may count on it.',
    text: 'Many panel warranties require routine cleaning with approved methods to stay valid, and the wrong cleaner or tool can void them.',
    sources: ['aurora'],
  },
  {
    icon: Eye,
    title: 'A second set of eyes on your roof.',
    text: 'Brandon works panel by panel, so he spots what you can’t see from the ground, like shingles that need attention.',
  },
  {
    icon: Smartphone,
    title: 'You can see it in your app.',
    text: 'If your system has a monitoring app, compare a sunny day before and after a cleaning. Kam M. saw the difference in SolarEdge.',
    link: ['#reviews', 'Read Kam’s review'],
  },
]

function Sources({ ids }) {
  return (
    <span className="source">
      {ids.length > 1 ? 'Sources: ' : 'Source: '}
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && ', '}
          <a href={SOURCES[id][1]} target="_blank" rel="noreferrer">{SOURCES[id][0]}</a>
        </span>
      ))}
    </span>
  )
}

export default function Why({ onBook }) {
  return (
    <section id="why" className="section why">
      <div className="container">
        <div className="why-grid">
          <div className="why-copy">
            <h2>Your panels are dirtier than they look.</h2>
            <p>
              From the driveway, a dusty panel still looks blue. Up close, a film of dust, pollen
              and droppings sits between the sun and your cells.
            </p>
            <ul className="facts">
              <li>
                <strong>About 7% a year.</strong> That’s the average output U.S. panels lose to dirt,
                and dry, dusty places lose more. <Sources ids={['aurora']} />
              </li>
              <li>
                <strong>Rain won’t finish the job.</strong> NREL researchers found rain rinses off some
                pollen, but not enough to bring output back. A 2026 study saw the same with bird
                droppings: only a hand cleaning brought the panels all the way back.{' '}
                <Sources ids={['nrel', 'pvmag']} />
              </li>
              <li>
                <strong>Foothill seasons are rough on glass.</strong> Oak and pine pollen in spring, dust
                off dry grass and dirt roads all summer, and some years, wildfire ash.
              </li>
            </ul>
          </div>
          <WipePanel onBook={onBook} />
        </div>

        <div className="reasons">
          <h3>More reasons to keep them clean</h3>
          <ul className="reasons-list">
            {REASONS.map(({ icon: Icon, title, text, sources, link }) => (
              <li key={title} className="reason">
                <span className="suds-icon" aria-hidden="true"><Icon size={22} /></span>
                <div>
                  <p><strong>{title}</strong> {text}</p>
                  {sources && <Sources ids={sources} />}
                  {link && <a className="reason-link" href={link[0]}>{link[1]}</a>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
