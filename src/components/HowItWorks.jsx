const STEPS = [
  {
    title: 'Tell us what you need',
    text: 'Pick the services, then ask for a free quote or book a time. It takes about a minute.',
  },
  {
    title: 'You get a price first',
    text: 'For a free quote, Brandon comes out and looks it over. For a booking, we text or call to confirm the time and price.',
  },
  {
    title: 'The work gets done',
    text: 'Panels washed edge to edge, gutters cleared or guarded, windows cleaned inside and out.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how" className="section how">
      <div className="container">
        <div className="section-head">
          <h2>How it works</h2>
          <p>Three steps, and only the first one is on you.</p>
        </div>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="step">
              <span className="step-num cell" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <a className="btn btn-primary" href="#book">Start step one</a>
      </div>
    </section>
  )
}
