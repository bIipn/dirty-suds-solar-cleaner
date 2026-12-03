import Nav from './components/Nav'
import Hero from './components/Hero'
import Services from './components/Services'
import Why from './components/Why'
import PureWater from './components/PureWater'
import HowItWorks from './components/HowItWorks'
import Work from './components/Work'
import Reviews from './components/Reviews'
import Booking from './components/Booking'
import AreaFaq from './components/AreaFaq'
import Footer from './components/Footer'
import MobileBookBar from './components/MobileBookBar'
import { business } from './data/business'
import { goToRequest } from './lib/request'

const panelCleaning = business.services.find((s) => s.id === 'solar')?.name

export default function App() {
  // the wipe demo's button: straight to the form, set to book a panel cleaning
  const bookPanels = () => goToRequest({ type: 'book', service: panelCleaning })
  return (
    <>
      <a className="skip-link" href="#book">Skip to the request form</a>
      <Nav />
      <main>
        <Hero />
        <Services />
        <Why onBook={bookPanels} />
        <PureWater />
        <Work />
        <Reviews />
        <HowItWorks />
        <Booking />
        <AreaFaq />
      </main>
      <Footer />
      <MobileBookBar />
    </>
  )
}
