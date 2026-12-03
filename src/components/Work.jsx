import { useEffect, useRef, useState } from 'react'
import { ExternalLink, X } from 'lucide-react'
import { photos } from '../data/photos'
import { business } from '../data/business'

// Drag the handle to compare the same roof before and after
function BeforeAfter({ before, after, alt }) {
  const [x, setX] = useState(50)
  return (
    <figure className="ba">
      <img src={before} alt={`Before cleaning: ${alt}`} loading="lazy" />
      <img src={after} alt={`After cleaning: ${alt}`} loading="lazy" className="ba-after" style={{ clipPath: `inset(0 0 0 ${x}%)` }} />
      <span className="ba-handle" style={{ left: `${x}%` }} aria-hidden="true" />
      <span className="ba-tag ba-tag-before" aria-hidden="true">Before</span>
      <span className="ba-tag ba-tag-after" aria-hidden="true">After</span>
      <input type="range" min="0" max="100" value={x} onChange={(e) => setX(+e.target.value)} aria-label="Compare before and after" />
    </figure>
  )
}

// Photos laid out like the cells of a solar panel: white grout, rounded corners
function PanelGallery() {
  const dialog = useRef()
  const [open, setOpen] = useState(null)
  useEffect(() => { if (open) dialog.current?.showModal() }, [open])

  return (
    <>
      <div className="panel-grid">
        {photos.map((p) => p.after ? (
          <div key={p.src} className="panel-cell is-wide"><BeforeAfter before={p.src} after={p.after} alt={p.alt} /></div>
        ) : (
          <button key={p.src} type="button" className="panel-cell" onClick={() => setOpen(p)} aria-label={`View larger: ${p.alt}`}>
            <img src={p.src} alt={p.alt} loading="lazy" />
            {p.caption && <span className="panel-caption">{p.caption}</span>}
          </button>
        ))}
      </div>
      <dialog ref={dialog} className="lightbox" onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        {open && <img src={open.src} alt={open.alt} />}
        <button type="button" className="lightbox-close" onClick={() => dialog.current.close()}>
          <X size={22} aria-hidden="true" /><span className="sr-only">Close photo</span>
        </button>
      </dialog>
    </>
  )
}

// Until photos are added, show the live Facebook page (official embed, always current)
function FacebookFeed() {
  const box = useRef()
  const [w, setW] = useState(0)
  useEffect(() => { setW(Math.min(500, Math.max(280, Math.floor(box.current.clientWidth)))) }, [])
  const src = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(business.links.facebook)}&tabs=timeline&width=${w}&height=620&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`
  return (
    <div className="fb-feed">
      <div className="fb-copy">
        <p>
          Before-and-after shots from real roofs around Amador and El Dorado County. Scroll the feed,
          or open the page for every photo.
        </p>
        <a className="btn btn-quiet" href={business.links.facebook} target="_blank" rel="noreferrer">
          See all photos on Facebook <ExternalLink size={16} aria-hidden="true" />
        </a>
      </div>
      <div ref={box} className="fb-frame">
        {w > 0 && (
          <iframe
            title="Dirty Suds Solar Cleaning on Facebook" src={src} width={w} height="620"
            style={{ border: 'none', overflow: 'hidden' }} scrolling="no" allow="encrypted-media" loading="lazy"
          />
        )}
      </div>
    </div>
  )
}

export default function Work() {
  return (
    <section id="work" className="section work">
      <div className="container">
        <div className="section-head">
          <h2>Recent jobs</h2>
          <p>{photos.length ? 'Real roofs, straight off the Dirty Suds Facebook page. Tap any photo to see it bigger.' : 'New jobs go up on the Facebook page first.'}</p>
        </div>
        {photos.length ? (
          <>
            <PanelGallery />
            <a className="btn btn-quiet work-more" href={business.links.facebook} target="_blank" rel="noreferrer">
              More jobs on Facebook <ExternalLink size={16} aria-hidden="true" />
            </a>
          </>
        ) : <FacebookFeed />}
      </div>
    </section>
  )
}
