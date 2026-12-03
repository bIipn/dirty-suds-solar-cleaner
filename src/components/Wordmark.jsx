import emblem from '../assets/emblem.png'

// The logo for the nav and footer: real emblem art + the wordmark set in Lato, so it stays crisp.
export default function Wordmark({ tone = 'dark', size = 'sm' }) {
  return (
    <span className={`wordmark wordmark-${size} wordmark-${tone}`}>
      <img src={emblem} alt="" width="512" height="458" />
      <span className="wordmark-text">
        <span className="wm-1">Dirty Suds</span>
        <span className="wm-2">Solar Cleaning</span>
      </span>
    </span>
  )
}
