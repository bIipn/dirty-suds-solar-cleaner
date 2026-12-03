import Wordmark from './Wordmark'
import { business, telHref } from '../data/business'
import { presetRequest } from '../lib/request'

export default function Footer() {
  const { links } = business
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Wordmark tone="light" size="md" />
          <p>Solar panel cleaning, gutter guards, gutters and windows for Amador and El Dorado County. Locally owned in {business.baseTown}, CA.</p>
        </div>
        <div>
          <h2 className="footer-h">Get in touch</h2>
          <ul>
            {business.phone && <li><a href={telHref(business.phone)}>{business.phone}</a></li>}
            {business.email && <li><a href={`mailto:${business.email}`}>{business.email}</a></li>}
            <li><a href={links.messenger} target="_blank" rel="noreferrer">Message on Facebook</a></li>
            <li><a href="#book" onClick={() => presetRequest({ type: 'quote' })}>Get a free quote</a></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-h">Find us on</h2>
          <ul>
            <li><a href={links.facebook} target="_blank" rel="noreferrer">Facebook</a></li>
            <li><a href={links.yelp} target="_blank" rel="noreferrer">Yelp</a></li>
            <li><a href={links.nextdoor} target="_blank" rel="noreferrer">Nextdoor</a></li>
          </ul>
        </div>
      </div>
      <div className="container footer-base">
        <span>© {new Date().getFullYear()} {business.name}</span>
        {business.credit && <a href={business.credit.url} target="_blank" rel="noreferrer">{business.credit.label}</a>}
      </div>
    </footer>
  )
}
