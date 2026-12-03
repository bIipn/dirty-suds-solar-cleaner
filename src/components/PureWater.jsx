import { Droplets, Gauge, Sparkles } from 'lucide-react'
import rinse from '../assets/work/brandon-rinse.jpg'
import { business } from '../data/business'

// Their own About text: "We don't use any chemicals. We use a reverse osmosis and deionized system.
// We use a TDS meter (total dissolved solids) to check your purity of water before each use."
const POINTS = [
  {
    icon: Droplets,
    title: 'Reverse osmosis and deionized',
    text: 'The water is filtered until there’s nothing left in it to spot your glass, so panels dry clear.',
  },
  {
    icon: Gauge,
    title: 'Tested before every job',
    text: 'A TDS meter checks the water’s total dissolved solids before it ever touches your roof.',
  },
  {
    icon: Sparkles,
    title: 'Brushed and rinsed by hand',
    text: 'Brandon and his crew work the array panel by panel, then rinse with the same pure water.',
  },
]

export default function PureWater() {
  return (
    <section id="clean" className="section pure">
      <div className="container pure-grid">
        <figure className="pure-photo">
          <img src={rinse} alt="Brandon on a roof rinsing a solar array with a long spray wand" loading="lazy" width="600" height="601" />
          <figcaption>{business.ownerFull}, owner, rinsing an array in Jackson.</figcaption>
        </figure>
        <div className="pure-copy">
          <h2>Pure water. No chemicals.</h2>
          <p className="lede">
            The name says suds, but nothing goes on your panels except purified water.
            No soap film left behind to catch the next round of dust.
          </p>
          <ul className="pure-points">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="pure-icon" aria-hidden="true"><Icon size={22} /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ul>
          <div className="also">
            <h3>We also clean</h3>
            <ul>{business.alsoClean.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  )
}
