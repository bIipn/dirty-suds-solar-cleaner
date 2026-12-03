// Job photos from the Dirty Suds Facebook page (Mobile uploads) and a customer's posts.
// To add one: drop the file in src/assets/work/, import it, and add an entry.
// (Files in /public/work/ also work: { src: '/work/name.jpg', alt: '…' })
// Optional: caption: 'short line' shows on the photo.
// A before/after pair from the same spot becomes a drag slider: { src: before, after: afterImg, alt }

import hills from '../assets/work/tile-roof-hills.jpg'
import dusty from '../assets/work/dusty-panels.jpg'
import topdown from '../assets/work/tile-roof-topdown.jpg'
import brush from '../assets/work/brandon-brush.jpg'
import clean from '../assets/work/tile-roof-clean.jpg'
import street1 from '../assets/work/roof-street-1.jpg'
import houseClean from '../assets/work/roof-house-clean.jpg'
import tileHose from '../assets/work/tile-roof-dusty.jpg'
import street2 from '../assets/work/roof-street-2.jpg'

// Nine photos = a 3 × 3 panel on desktop
export const photos = [
  { src: hills, alt: 'Freshly washed black panels on a tile roof, with oak-covered foothills behind' },
  { src: dusty, alt: 'Solar panels coated in gray dust under a blue sky, before cleaning' },
  { src: topdown, alt: 'Looking straight down on two rows of clean panels on a tile roof' },
  { src: brush, alt: 'Brandon scrubbing a roof array with a long-handled brush' },
  { src: clean, alt: 'A long run of clean panels on a tile roof next to a metal patio cover' },
  { src: street1, alt: 'An array on a pitched roof above a busy street' },
  { src: houseClean, alt: 'Shining panels beside a two-story house' },
  { src: tileHose, alt: 'A two-row array on a tile roof, hose laid out and ready to wash' },
  { src: street2, alt: 'A long row of panels on a roof over an intersection' },
]
