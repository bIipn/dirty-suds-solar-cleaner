import { ExternalLink, Star } from 'lucide-react'
import { reviews } from '../data/reviews'
import { business } from '../data/business'

const SOURCES = [
  { label: 'Facebook', text: business.facebookRecommend || 'Recommendations on their page', href: business.links.facebookReviews },
  { label: 'Yelp', text: 'Reviews from Diamond Springs and around', href: business.links.yelp },
  { label: 'Nextdoor', text: 'What your neighbors recommend', href: business.links.nextdoor },
]

function Stars({ n }) {
  return (
    <span className="stars" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} size={18} aria-hidden="true" fill={i < n ? 'currentColor' : 'none'} />
      ))}
    </span>
  )
}

export default function Reviews() {
  const has = reviews.length > 0
  return (
    <section id="reviews" className="section reviews">
      <div className="container">
        <div className="section-head">
          <h2>What neighbors say</h2>
          <p>
            {has
              ? 'Word for word, from customers who tagged Dirty Suds on Facebook.'
              : 'Customers around Amador and El Dorado County post their reviews here. Have a look.'}
          </p>
        </div>

        {has ? (
          <ul className="bubbles">
            {reviews.map((r, i) => (
              <li key={i} className="bubble">
                {r.rating ? <Stars n={r.rating} /> : null}
                <blockquote>{r.text}</blockquote>
                <p className="bubble-who">
                  <strong>{r.name}</strong>
                  {r.town ? `, ${r.town}` : ''}
                  {r.source ? <span className="bubble-src">on {r.source}{r.date ? `, ${r.date}` : ''}</span> : null}
                </p>
              </li>
            ))}
          </ul>
        ) : null}

        <ul className={`review-links${has ? ' is-compact' : ''}`}>
          {SOURCES.map((s) => (
            <li key={s.label}>
              <a className="cell review-link" href={s.href} target="_blank" rel="noreferrer">
                <span className="review-link-name">{s.label}</span>
                <span className="review-link-text">{s.text}</span>
                <ExternalLink size={18} aria-hidden="true" className="review-link-icon" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
