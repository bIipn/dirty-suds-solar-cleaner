import { lazy, Suspense } from 'react'
import { Phone } from 'lucide-react'
import { business, telHref } from '../data/business'
import { presetRequest } from '../lib/request'

// three.js only downloads with the hero, in its own chunk, so the rest of the page paints right away
const LogoScene = lazy(() => import('./three/LogoScene.jsx'))

export default function Hero() {
  return (
    <section className="hero" id="top">
      <Suspense fallback={<div className="logo-stage" aria-hidden="true" />}>
        <LogoScene />
      </Suspense>
      <div className="hero-copy container">
        <h1>Solar panel cleaning for the foothills.</h1>
        <p className="lede">
          Dust, pollen, ash and bird droppings cut what your panels make. Brandon and the Dirty Suds
          crew wash them off with pure water and no chemicals, from Jackson to Diamond Springs.
          Gutter guards, gutters and windows too.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#book" onClick={() => presetRequest({ type: 'quote' })}>Get a free quote</a>
          <a className="btn btn-quiet" href={telHref(business.phone)}>
            <Phone size={18} aria-hidden="true" /> Call or text {business.phone}
          </a>
        </div>
        <p className="hero-note">Locally owned in {business.baseTown}. Tap the logo.</p>
      </div>
    </section>
  )
}
