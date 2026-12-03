import { useEffect, useState } from 'react'
import { Phone } from 'lucide-react'
import { business, telHref } from '../data/business'
import { presetRequest } from '../lib/request'

// Phone-only bar that keeps the request form one tap away once you've scrolled past the hero
export default function MobileBookBar() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    // hidden over the hero, the form, and the free-quote band (each already has its own button)
    let pastHero = false
    const covering = new Set()
    const update = () => setShow(pastHero && covering.size === 0)
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target.id === 'top') pastHero = !e.isIntersecting
        else if (e.isIntersecting) covering.add(e.target)
        else covering.delete(e.target)
      }
      update()
    }, { threshold: 0.05 })
    document.querySelectorAll('#top, #book, .quote-band').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div className={`mobile-bar${show ? ' is-on' : ''}`} aria-hidden={!show}>
      <a className="btn btn-primary" href="#book" tabIndex={show ? 0 : -1} onClick={() => presetRequest({ type: 'quote' })}>Get a free quote</a>
      {business.phone && (
        <a className="btn btn-quiet mobile-bar-call" href={telHref(business.phone)} tabIndex={show ? 0 : -1}>
          <Phone size={20} aria-hidden="true" /><span className="sr-only">Call</span>
        </a>
      )}
    </div>
  )
}
