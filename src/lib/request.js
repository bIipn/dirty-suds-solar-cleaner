// Lets any button on the page open the request form with choices already made, e.g.
//   presetRequest({ type: 'quote' })
//   goToRequest({ type: 'book', service: 'Solar panel cleaning' })
// Booking.jsx listens for the event and fills in what it's given.

export const REQUEST_EVENT = 'dirtysuds:request'

export function presetRequest(detail = {}) {
  window.dispatchEvent(new CustomEvent(REQUEST_EVENT, { detail }))
}

// For buttons (links with href="#book" scroll on their own and only need presetRequest)
export function goToRequest(detail) {
  presetRequest(detail)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById('book')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
}
