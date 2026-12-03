// Vercel serverless function: POST /api/book
// Emails each request (free quote or booking) to the owner through Resend (resend.com — free tier is plenty).
//
// Set these in Vercel → Project → Settings → Environment Variables:
//   RESEND_API_KEY      your Resend API key
//   BOOKING_TO_EMAIL    where requests go (owner's inbox; comma-separate for more than one)
//   BOOKING_FROM_EMAIL  optional sender on a domain verified in Resend,
//                       e.g. "Dirty Suds Bookings <book@dirtysudssolar.com>"
// Without them the endpoint answers 503 and the site falls back to "send it on Messenger".

const LIMITS = {
  type: 10, services: 200,
  name: 80, phone: 30, email: 120, address: 160, town: 60, notes: 1000, contact: 10,
  panels: 40, mount: 40, last: 40, date: 20, dateLabel: 60, window: 20, windowLabel: 60,
}
const REQUIRED = ['type', 'services', 'name', 'phone', 'address', 'town', 'date', 'window']
const SOLAR_REQUIRED = ['panels', 'mount'] // only when a solar service is picked
const hits = new Map() // best-effort rate limit, per warm instance

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Use POST.' })
  }

  let body = req.body
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch { body = {} } }
  body = body && typeof body === 'object' ? body : {}

  // honeypot: real people never see or fill the "company" field
  if (body.company) return res.status(200).json({ ok: true })

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  if (recent.length >= 5) return res.status(429).json({ error: 'Too many requests from this device. Try again in a few minutes.' })
  hits.set(ip, [...recent, now])

  if (Array.isArray(body.services)) body.services = body.services.map(String).join(', ')
  const f = {}
  for (const [k, max] of Object.entries(LIMITS)) f[k] = String(body[k] ?? '').trim().slice(0, max)
  const solar = /solar/i.test(f.services)
  const missing = [...REQUIRED, ...(solar ? SOLAR_REQUIRED : [])].filter((k) => !f[k])
  if (missing.length) return res.status(400).json({ error: `Missing: ${missing.join(', ')}.` })
  if (!['quote', 'book'].includes(f.type)) return res.status(400).json({ error: 'Pick a free quote or a booking.' })
  if (f.phone.replace(/\D/g, '').length < 10) return res.status(400).json({ error: 'Add a 10-digit phone number.' })
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return res.status(400).json({ error: 'That email doesn’t look right.' })

  const key = process.env.RESEND_API_KEY
  const to = process.env.BOOKING_TO_EMAIL
  if (!key || !to) return res.status(503).json({ error: 'Online booking isn’t connected yet.', code: 'not_configured' })

  const quote = f.type === 'quote'
  const kind = quote ? 'Free quote request' : 'Booking request'
  const rows = [
    ['Wants', quote ? 'A free quote: come out and take a look' : 'To book the work'],
    ['Services', f.services],
    ['Name', f.name],
    ['Phone', f.phone],
    ['Email', f.email || '—'],
    ['Address', `${f.address}, ${f.town}`],
    [quote ? 'Come by' : 'When', `${f.dateLabel || f.date}, ${f.windowLabel || f.window}`],
    ...(solar ? [['Panels', `${f.panels}, ${f.mount}`], ['Last cleaned', f.last || '—']] : []),
    ['Reach them by', f.contact || 'Text'],
    ['Notes', f.notes || '—'],
  ]
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n')
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#0a1b3d">
<h2 style="margin:0 0 14px;font-size:20px">New ${kind.toLowerCase()}</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows.map(([k, v]) =>
    `<tr><td style="color:#5a6a85;vertical-align:top;white-space:nowrap">${esc(k)}</td><td><strong>${esc(v).replace(/\n/g, '<br>')}</strong></td></tr>`).join('')}</table>
<p style="color:#5a6a85;font-size:13px;margin-top:16px">Reply to this email or ${f.contact === 'Call' ? 'call' : 'text'} ${esc(f.phone)} to confirm.</p></div>`

  const subject = `${kind}: ${f.name}, ${f.town} (${f.dateLabel || f.date})`.replace(/[\r\n]+/g, ' ')
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.BOOKING_FROM_EMAIL || 'Dirty Suds Bookings <onboarding@resend.dev>',
      to: to.split(',').map((s) => s.trim()).filter(Boolean),
      ...(f.email ? { reply_to: f.email } : {}),
      subject,
      text,
      html,
    }),
  }).catch(() => null)

  if (!r || !r.ok) return res.status(502).json({ error: 'The email service didn’t accept the request.', code: 'send_failed' })
  return res.status(200).json({ ok: true })
}
