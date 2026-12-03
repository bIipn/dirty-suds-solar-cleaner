import WipePanel from './WipePanel'

export default function Why({ onBook }) {
  return (
    <section id="why" className="section why">
      <div className="container why-grid">
        <div className="why-copy">
          <h2>Your panels are dirtier than they look.</h2>
          <p>
            From the driveway, a dusty panel still looks blue. Up close, a film of dust, pollen
            and droppings sits between the sun and your cells.
          </p>
          <ul className="facts">
            <li>
              <strong>About 7% a year.</strong> That’s the average output U.S. panels lose to dirt,
              and dry, dusty places lose more.{' '}
              <a className="source" href="https://www.aurorasolar.com/home-solar/blog/solar-101/solar-panel-cleaning-guide" target="_blank" rel="noreferrer">Source: Aurora Solar</a>
            </li>
            <li>
              <strong>Rain won’t finish the job.</strong> It loosens some dust, then leaves a film
              behind as it dries. Droppings and sap stay put.
            </li>
            <li>
              <strong>Foothill summers are rough on glass.</strong> Dry grass, dirt roads, pollen and,
              some years, wildfire ash all land on your roof.
            </li>
          </ul>
        </div>
        <WipePanel onBook={onBook} />
      </div>
    </section>
  )
}
