import { useEffect, useState } from 'react'
import { Phone } from 'lucide-react'
import { business, telHref } from '../data/business'

// Phone-only bar that keeps "Book" one tap away once you've scrolled past the hero
export default function MobileBookBar() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let pastHero = false, atBooking = false
    const update = () => setShow(pastHero && !atBooking)
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target.id === 'top') pastHero = !e.isIntersecting
        if (e.target.id === 'book') atBooking = e.isIntersecting
      }
      update()
    }, { threshold: 0.05 })
    ;['top', 'book'].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])

  return (
    <div className={`mobile-bar${show ? ' is-on' : ''}`} aria-hidden={!show}>
      <a className="btn btn-primary" href="#book" tabIndex={show ? 0 : -1}>Book a cleaning</a>
      {business.phone && (
        <a className="btn btn-quiet mobile-bar-call" href={telHref(business.phone)} tabIndex={show ? 0 : -1}>
          <Phone size={20} aria-hidden="true" /><span className="sr-only">Call</span>
        </a>
      )}
    </div>
  )
}
