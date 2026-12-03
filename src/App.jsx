import Nav from './components/Nav'
import Hero from './components/Hero'
import Why from './components/Why'
import PureWater from './components/PureWater'
import HowItWorks from './components/HowItWorks'
import Work from './components/Work'
import Reviews from './components/Reviews'
import Booking from './components/Booking'
import AreaFaq from './components/AreaFaq'
import Footer from './components/Footer'
import MobileBookBar from './components/MobileBookBar'

export default function App() {
  const goBook = () => document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' })
  return (
    <>
      <a className="skip-link" href="#book">Skip to booking</a>
      <Nav />
      <main>
        <Hero />
        <Why onBook={goBook} />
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
