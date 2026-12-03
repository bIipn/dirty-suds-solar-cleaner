// Everything about the business lives here. Change it and the whole site updates.
// Source: their Facebook page (Dec 2026). Blank fields hide whatever uses them.

export const business = {
  name: 'Dirty Suds Solar Cleaning',
  owner: 'Brandon', // used in the booking confirmation ("Brandon will text you…")
  ownerFull: 'Brandon Wedge',
  phone: '(916) 996-1129',
  email: 'dirtysudssolarcleaning@outlook.com',
  baseTown: 'Jackson',
  zip: '95642',

  // Jackson from the Facebook page; the rest from their Nextdoor/Yelp listings and posted jobs
  serviceArea: ['Jackson', 'Sutter Creek', 'Ione', 'Diamond Springs'],

  // What Dirty Suds does, in page order: the Services panel and the request form both read this.
  // From their About ("solar panels, solar fields, gutters and outside windows") plus Ev's notes
  // (Dec 2026): inside windows too, and Brandon installs gutter guards.
  // id picks the icon (see Services.jsx). solar: true makes the form ask about panel count and mounting.
  services: [
    { id: 'solar', name: 'Solar panel cleaning', text: 'Pure water, no chemicals. Every panel brushed and rinsed by hand.', solar: true },
    { id: 'fields', name: 'Solar fields', text: 'Ground-mount arrays and bigger systems, cleaned the same way.', solar: true },
    { id: 'guards', name: 'Gutter guards', text: 'Installed to keep leaves and pine needles out. Brandon comes out and quotes it free.' },
    { id: 'gutters', name: 'Gutter cleaning', text: 'Cleared of leaves and needles so the water drains where it should.' },
    { id: 'windows', name: 'Windows', text: 'Washed inside and out.' },
  ],

  // shown on the Facebook review tile; update it from the page now and then
  facebookRecommend: '88% recommend, 7 reviews',

  links: {
    facebook: 'https://www.facebook.com/DirtySudsSolarCleaning/',
    facebookReviews: 'https://www.facebook.com/DirtySudsSolarCleaning/reviews',
    messenger: 'https://m.me/DirtySudsSolarCleaning',
    yelp: 'https://www.yelp.com/biz/dirty-suds-solar-cleaning-diamond-springs',
    nextdoor: 'https://nextdoor.com/pages/dirty-suds-solar-cleaning-ione-ca/',
  },

  booking: {
    endpoint: '/api/book',
    daysAhead: 21, // how far out the calendar goes
    closedDays: [0], // 0 = Sunday, 6 = Saturday. Days the calendar won't offer.
  },

  credit: { label: 'Site by Ev Holt', url: 'https://3verettholt.com' },
}

export const telHref = (p) => `tel:+1${p.replace(/\D/g, '')}`
export const smsHref = (p, body = '') => `sms:+1${p.replace(/\D/g, '')}${body ? `?&body=${encodeURIComponent(body)}` : ''}`
