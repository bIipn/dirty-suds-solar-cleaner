const STEPS = [
  {
    title: 'Request a time',
    text: 'Tell us how many panels you have, then pick a day and a time window. It takes about a minute.',
  },
  {
    title: 'We confirm with you',
    text: 'We text or call to lock in the time and answer any questions about your system.',
  },
  {
    title: 'Your panels get washed',
    text: 'Every panel, edge to edge: dust, pollen, droppings and water spots off the glass.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how" className="section how">
      <div className="container">
        <div className="section-head">
          <h2>How booking works</h2>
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
