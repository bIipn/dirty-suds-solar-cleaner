import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronLeft, Copy, Mail, MessageCircle, Phone } from 'lucide-react'
import { business, smsHref, telHref } from '../data/business'
import { REQUEST_EVENT } from '../lib/request'

const SERVICES = business.services.map((s) => s.name)
const SOLAR = business.services.filter((s) => s.solar).map((s) => s.name)
const TYPES = [
  { id: 'quote', label: 'Free quote', text: `${business.owner || 'Someone'} comes out, looks it over and gives you a price.` },
  { id: 'book', label: 'Book a time', text: 'You know what you need. We confirm the price with you first.' },
]
const PANELS = ['Up to 15', '16–30', '31–50', 'More than 50', 'Not sure']
const MOUNTS = ['One-story roof', 'Two-story roof', 'Ground mount', 'Something else']
const LAST = ['Never', 'Within the last year', '1–2 years ago', 'Not sure']
const WINDOWS = [
  { id: 'early', label: 'Early morning', time: '7–10 am', note: 'Best for panels: the glass is still cool' },
  { id: 'late', label: 'Late morning', time: '10 am–1 pm' },
  { id: 'afternoon', label: 'Afternoon', time: '1–4 pm' },
  { id: 'any', label: 'Any time', time: 'Whatever’s open' },
]
const CONTACT = ['Text', 'Call', 'Email']
const STEP_NAMES = ['What you need', 'Pick a time', 'Your info']
const EMPTY = {
  services: [], type: '', panels: '', mount: '', last: '', date: '', window: '',
  name: '', phone: '', email: '', address: '', town: '', contact: 'Text', notes: '', company: '',
}

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
function upcomingDays(range, closed) {
  const out = [], d = new Date()
  d.setHours(12, 0, 0, 0)
  for (let i = 1; i <= range; i++) {
    d.setDate(d.getDate() + 1)
    if (!closed.includes(d.getDay())) out.push(new Date(d))
  }
  return out
}
const dayLabel = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

// an option with a bold label and a line under it (request type, time windows)
const CardOpt = ({ label, text, note }) => (
  <span className="card-opt">
    <span className="card-opt-label">{label}</span>
    {text && <span className="card-opt-text">{text}</span>}
    {note && <span className="card-opt-note">{note}</span>}
  </span>
)

function Choice({ name, legend, hint, options, value, onChange, error, render, className = '' }) {
  return (
    <fieldset className={`field ${className}`} aria-invalid={!!error}>
      <legend>{legend}{hint && <span className="field-hint"> {hint}</span>}</legend>
      <div className="chips">
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.id
          return (
            <label key={v} className={`chip${value === v ? ' is-on' : ''}`}>
              <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
              {render ? render(o) : o}
            </label>
          )
        })}
      </div>
      {error && <p className="field-error">{error}</p>}
    </fieldset>
  )
}

// pick-several version of Choice: the little box says "you can tick more than one"
function Checks({ name, legend, hint, options, values, onToggle, error }) {
  return (
    <fieldset className="field" aria-invalid={!!error}>
      <legend>{legend}{hint && <span className="field-hint"> {hint}</span>}</legend>
      <div className="chips">
        {options.map((o) => {
          const on = values.includes(o)
          return (
            <label key={o} className={`chip chip-check${on ? ' is-on' : ''}`}>
              <input type="checkbox" name={name} value={o} checked={on} onChange={() => onToggle(o)} />
              <span className="chip-box" aria-hidden="true">{on && <Check size={14} strokeWidth={3} />}</span>
              {o}
            </label>
          )
        })}
      </div>
      {error && <p className="field-error">{error}</p>}
    </fieldset>
  )
}

function Input({ id, label, hint, error, textarea, ...props }) {
  const Tag = textarea ? 'textarea' : 'input'
  return (
    <div className="field">
      <label htmlFor={id}>{label}{hint && <span className="field-hint"> {hint}</span>}</label>
      <Tag id={id} className="input" aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...props} />
      {error && <p className="field-error" id={`${id}-err`}>{error}</p>}
    </div>
  )
}

export default function Booking() {
  const [step, setStep] = useState(0)
  const [f, setF] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | fallback
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState(false)
  const days = useMemo(() => upcomingDays(business.booking.daysAhead, business.booking.closedDays), [])

  // "Get a free quote" and "Book the real thing" elsewhere on the page arrive with choices made
  useEffect(() => {
    const onPreset = (e) => {
      const { type, service } = e.detail || {}
      const okType = TYPES.some((t) => t.id === type)
      const okService = SERVICES.includes(service)
      setF((x) => ({
        ...x,
        type: okType ? type : x.type,
        services: okService && !x.services.includes(service) ? [...x.services, service] : x.services,
      }))
      setErrors((er) => ({ ...er, ...(okType && { type: undefined }), ...(okService && { services: undefined }) }))
    }
    window.addEventListener(REQUEST_EVENT, onPreset)
    return () => window.removeEventListener(REQUEST_EVENT, onPreset)
  }, [])

  const set = (k) => (v) => {
    setF((x) => ({ ...x, [k]: v }))
    setErrors((e) => ({ ...e, [k]: undefined }))
  }
  const toggleService = (s) => {
    setF((x) => ({ ...x, services: x.services.includes(s) ? x.services.filter((v) => v !== s) : [...x.services, s] }))
    setErrors((e) => ({ ...e, services: undefined }))
  }

  const quote = f.type === 'quote'
  const picked = SERVICES.filter((s) => f.services.includes(s)) // page order, not click order
  const solar = picked.some((s) => SOLAR.includes(s))
  // the cool-glass tip only matters when panels are getting washed that day
  const windows = solar && f.type === 'book' ? WINDOWS : WINDOWS.map(({ note, ...w }) => w)
  const win = WINDOWS.find((w) => w.id === f.window)
  const date = days.find((d) => ymd(d) === f.date)
  const when = date && win ? `${dayLabel(date)}, ${win.label.toLowerCase()} (${win.time})` : ''
  const kind = quote ? 'Free quote request' : 'Booking request'

  const validate = (s) => {
    const e = {}
    if (s === 0) {
      if (!picked.length) e.services = 'Pick at least one.'
      if (!f.type) e.type = 'Pick a free quote or a booking.'
      if (solar && !f.panels) e.panels = 'Pick roughly how many panels you have.'
      if (solar && !f.mount) e.mount = 'Pick where they’re mounted.'
    }
    if (s === 1) {
      if (!f.date) e.date = 'Pick a day.'
      if (!f.window) e.window = 'Pick a time window.'
    }
    if (s === 2) {
      if (!f.name.trim()) e.name = 'Add your name.'
      if (f.phone.replace(/\D/g, '').length < 10) e.phone = 'Add a 10-digit phone number so we can confirm.'
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)
      if (f.contact === 'Email' && !emailOk) e.email = 'Add your email, or pick text or call.'
      else if (f.email && !emailOk) e.email = 'That email doesn’t look right.'
      if (!f.address.trim()) e.address = 'Add the street address.'
      if (!f.town.trim()) e.town = 'Add the town.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const summary = [
    `${kind} from ${f.name || '(name)'}`,
    `Services: ${picked.join(', ')}`,
    solar ? `Panels: ${f.panels}, ${f.mount.toLowerCase()}${f.last ? `, last cleaned: ${f.last.toLowerCase()}` : ''}` : '',
    `${quote ? 'Come by' : 'Wants'}: ${when}`,
    `Address: ${f.address}, ${f.town}`,
    `Phone: ${f.phone}${f.email ? `  Email: ${f.email}` : ''}`,
    `Best way to reach: ${f.contact}`,
    f.notes ? `Notes: ${f.notes}` : '',
  ].filter(Boolean).join('\n')

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate(2)) return
    setStatus('sending'); setNotice('')
    try {
      const res = await fetch(business.booking.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...f,
          services: picked,
          panels: solar ? f.panels : '', mount: solar ? f.mount : '', last: solar ? f.last : '',
          dateLabel: date ? dayLabel(date) : f.date,
          windowLabel: win ? `${win.label} (${win.time})` : f.window,
        }),
      })
      if (res.ok) return setStatus('sent')
      const data = await res.json().catch(() => ({}))
      if (res.status === 400 || res.status === 429) { setNotice(data.error || 'Check the form and try again.'); return setStatus('idle') }
      setStatus('fallback')
    } catch {
      setStatus('fallback')
    }
  }

  const copy = async () => {
    try { await navigator.clipboard.writeText(summary); setCopied(true) } catch { setCopied(false) }
  }
  const reset = () => { setF(EMPTY); setStep(0); setStatus('idle'); setCopied(false) }
  const reach = f.contact === 'Email' ? `email you at ${f.email}` : `${f.contact === 'Call' ? 'call' : 'text'} you at ${f.phone}`

  return (
    <section id="book" className="section booking">
      <div className="container">
        <div className="section-head">
          <h2>Get a free quote or book a time</h2>
          <p>Tell us what you need and when works for you. We’ll confirm by {f.contact === 'Email' ? 'email' : 'text or call'} before anything’s set.</p>
        </div>

        <div className="book-grid">
          <div className="book-card">
            {status === 'sent' ? (
              <div className="book-done" role="status">
                <span className="book-done-mark"><Check size={30} aria-hidden="true" /></span>
                <h3>{quote ? 'Quote request sent.' : 'Booking request sent.'}</h3>
                <p>
                  {business.owner ? `${business.owner} will` : 'We’ll'} {reach} to confirm{' '}
                  {quote ? `${business.owner ? 'he' : 'we'} can come by ${when}.` : `${when} and the price.`}
                </p>
                <button type="button" className="btn btn-quiet" onClick={reset}>Send another request</button>
              </div>
            ) : status === 'fallback' ? (
              <div className="book-fallback" role="alert">
                <h3>Your request didn’t go through online.</h3>
                <p>Send it another way: copy it into Messenger, or text or email it straight to {business.owner || 'us'}.</p>
                <pre className="book-summary-text">{summary}</pre>
                <div className="book-fallback-actions">
                  <button type="button" className="btn btn-primary" onClick={copy}>
                    {copied ? <><Check size={18} aria-hidden="true" /> Copied</> : <><Copy size={18} aria-hidden="true" /> Copy request</>}
                  </button>
                  <a className="btn btn-quiet" href={business.links.messenger} target="_blank" rel="noreferrer">
                    <MessageCircle size={18} aria-hidden="true" /> Open Messenger
                  </a>
                  {business.phone && (
                    <a className="btn btn-quiet" href={smsHref(business.phone, summary)}><Phone size={18} aria-hidden="true" /> Text it</a>
                  )}
                  {business.email && (
                    <a className="btn btn-quiet" href={`mailto:${business.email}?subject=${encodeURIComponent(kind)}&body=${encodeURIComponent(summary)}`}>
                      <Mail size={18} aria-hidden="true" /> Email it
                    </a>
                  )}
                </div>
                <button type="button" className="link-btn" onClick={() => setStatus('idle')}>Back to the form</button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <ol className="book-steps" aria-label="Request steps">
                  {STEP_NAMES.map((s, i) => (
                    <li key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
                      <span className="book-step-num">{i < step ? <Check size={14} aria-hidden="true" /> : i + 1}</span>
                      <span className="book-step-name">{s}</span>
                    </li>
                  ))}
                </ol>

                {step === 0 && (
                  <div className="book-pane">
                    <Checks
                      name="services" legend="What do you need?" hint="Pick all that apply."
                      options={SERVICES} values={f.services} onToggle={toggleService} error={errors.services}
                    />
                    <Choice
                      name="type" legend="Free quote or booking?" options={TYPES} value={f.type} onChange={set('type')} error={errors.type}
                      className="choice-cards" render={(t) => <CardOpt label={t.label} text={t.text} />}
                    />
                    {solar && (
                      <>
                        <Choice name="panels" legend="How many panels?" options={PANELS} value={f.panels} onChange={set('panels')} error={errors.panels} />
                        <Choice name="mount" legend="Where are they mounted?" options={MOUNTS} value={f.mount} onChange={set('mount')} error={errors.mount} />
                        <Choice name="last" legend="When were they last cleaned?" options={LAST} value={f.last} onChange={set('last')} />
                      </>
                    )}
                  </div>
                )}

                {step === 1 && (
                  <div className="book-pane">
                    <fieldset className="field" aria-invalid={!!errors.date}>
                      <legend>{quote ? `When can ${business.owner || 'we'} come by?` : 'Pick a day'}</legend>
                      <div className="days">
                        {days.map((d) => {
                          const v = ymd(d)
                          return (
                            <label key={v} className={`day${f.date === v ? ' is-on' : ''}`}>
                              <input type="radio" name="date" value={v} checked={f.date === v} onChange={() => set('date')(v)} />
                              <span className="day-wk">{d.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                              <span className="day-num">{d.getDate()}</span>
                              <span className="day-mo">{d.toLocaleDateString('en-US', { month: 'short' })}</span>
                            </label>
                          )
                        })}
                      </div>
                      {errors.date && <p className="field-error">{errors.date}</p>}
                    </fieldset>
                    <Choice
                      name="window" legend="Pick a time window" options={windows} value={f.window} onChange={set('window')} error={errors.window}
                      className="choice-cards" render={(w) => <CardOpt label={w.label} text={w.time} note={w.note} />}
                    />
                  </div>
                )}

                {step === 2 && (
                  <div className="book-pane">
                    <div className="field-row">
                      <Input id="b-name" label="Your name" autoComplete="name" value={f.name} onChange={(e) => set('name')(e.target.value)} error={errors.name} />
                      <Input id="b-phone" label="Phone" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => set('phone')(e.target.value)} error={errors.phone} />
                    </div>
                    <Input id="b-email" label="Email" hint="(optional)" type="email" autoComplete="email" value={f.email} onChange={(e) => set('email')(e.target.value)} error={errors.email} />
                    <div className="field-row field-row-address">
                      <Input id="b-address" label="Street address" autoComplete="street-address" value={f.address} onChange={(e) => set('address')(e.target.value)} error={errors.address} />
                      <Input id="b-town" label="Town" list="towns" autoComplete="address-level2" value={f.town} onChange={(e) => set('town')(e.target.value)} error={errors.town} />
                      <datalist id="towns">{business.serviceArea.map((t) => <option key={t} value={t} />)}</datalist>
                    </div>
                    <Choice name="contact" legend="Best way to reach you" options={CONTACT} value={f.contact} onChange={set('contact')} />
                    <Input id="b-notes" label="Anything we should know?" hint="(gate code, dogs, how many stories)" textarea rows={3} value={f.notes} onChange={(e) => set('notes')(e.target.value)} />
                    <div className="hp" aria-hidden="true">
                      <label htmlFor="b-company">Company</label>
                      <input id="b-company" tabIndex={-1} autoComplete="off" value={f.company} onChange={(e) => set('company')(e.target.value)} />
                    </div>
                  </div>
                )}

                {notice && <p className="form-notice" role="alert">{notice}</p>}

                <div className="book-nav">
                  {step > 0 ? (
                    <button type="button" className="btn btn-quiet" onClick={() => setStep(step - 1)}>
                      <ChevronLeft size={18} aria-hidden="true" /> Back
                    </button>
                  ) : <span />}
                  {step < 2 ? (
                    <button type="button" className="btn btn-primary" onClick={() => validate(step) && setStep(step + 1)}>Continue</button>
                  ) : (
                    <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
                      {status === 'sending' ? 'Sending…' : quote ? 'Send quote request' : 'Send booking request'}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          <aside className="book-aside" aria-label="Your request so far">
            <h3>Your request</h3>
            <dl>
              <div><dt>Request</dt><dd>{f.type ? (quote ? 'Free quote' : 'Booking') : '—'}</dd></div>
              <div><dt>Services</dt><dd>{picked.length ? picked.join(', ') : '—'}</dd></div>
              {solar && <div><dt>Panels</dt><dd>{f.panels ? `${f.panels}, ${f.mount ? f.mount.toLowerCase() : '…'}` : '—'}</dd></div>}
              <div><dt>Day</dt><dd>{date ? dayLabel(date) : '—'}</dd></div>
              <div><dt>Time</dt><dd>{win ? `${win.label}, ${win.time}` : '—'}</dd></div>
            </dl>
            <p className="book-aside-note">Quotes are free. Nothing is booked until we confirm with you, and no payment is taken online.</p>
            {business.phone && (
              <p className="book-aside-call">Rather talk? <a href={telHref(business.phone)}>{business.phone}</a></p>
            )}
          </aside>
        </div>
      </div>
    </section>
  )
}
