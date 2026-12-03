import { useEffect, useState } from 'react'
import { Menu, Phone, X } from 'lucide-react'
import Wordmark from './Wordmark'
import { business, telHref } from '../data/business'
import { presetRequest } from '../lib/request'

const LINKS = [
  ['#services', 'Services'],
  ['#why', 'Why clean'],
  ['#clean', 'How we clean'],
  ['#work', 'Our work'],
  ['#reviews', 'Reviews'],
  ['#faq', 'FAQ'],
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  return (
    <header className={`nav${scrolled || open ? ' is-solid' : ''}`}>
      <div className="nav-inner">
        <a href="#top" className="nav-brand" aria-label="Dirty Suds Solar Cleaning, back to top" onClick={() => setOpen(false)}>
          <Wordmark size="sm" />
        </a>
        <nav className="nav-links" aria-label="Main">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="nav-cta">
          {business.phone && (
            <a className="nav-phone" href={telHref(business.phone)}>
              <Phone size={17} aria-hidden="true" /> <span>{business.phone}</span>
            </a>
          )}
          <a className="btn btn-primary btn-sm" href="#book" onClick={() => { setOpen(false); presetRequest({ type: 'quote' }) }}>Get a free quote</a>
          <button
            type="button" className="nav-toggle" aria-expanded={open} aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>
      <nav id="mobile-menu" className="nav-sheet" hidden={!open} aria-label="Mobile">
        {LINKS.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        <a className="btn btn-primary" href="#book" onClick={() => { setOpen(false); presetRequest({ type: 'quote' }) }}>Get a free quote</a>
      </nav>
    </header>
  )
}
