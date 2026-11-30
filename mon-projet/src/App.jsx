import './App.css'
import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import Hero from './components/Hero.jsx'
import Stats from './components/Stats.jsx'
import Engineering from './components/Engineering.jsx'
import Details from './components/Details.jsx'
import Gallery from './components/Gallery.jsx'
import Testimonial from './components/Testimonial.jsx'
import Allocation from './components/Allocation.jsx'
import ContactPage from './components/ContactPage.jsx'
import FaqPage from './components/FaqPage.jsx'
import LocationsPage from './components/LocationsPage.jsx'
import LocationDetailPage from './components/LocationDetailPage.jsx'
import RentalConditionsPage from './pages/RentalConditionsPage.jsx'
import QuotePage from './pages/QuotePage.jsx'
import FleetPage from './pages/FleetPage.jsx'
import VehicleDetailPage from './pages/VehicleDetailPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ReviewsPage from './pages/ReviewsPage.jsx'
import PaymentPage from './pages/PaymentPage.jsx'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx'
import CookiesPage from './pages/CookiesPage.jsx'
import Footer from './components/Footer.jsx'
import CookieConsentProvider from './components/CookieConsentProvider.jsx'

function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Engineering />
      <Details />
      <Gallery />
      <Testimonial />
      <Allocation />
    </>
  )
}

function App() {
  return (
    <CookieConsentProvider>
      <>
        <ScrollToTop />
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar />
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/locations/:slug" element={<LocationDetailPage />} />
            <Route path="/conditions" element={<RentalConditionsPage />} />
            <Route path="/quote" element={<QuotePage />} />
            <Route path="/fleet" element={<FleetPage />} />
            <Route path="/fleet/:id" element={<VehicleDetailPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/reviews/:platform" element={<ReviewsPage />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/cookies" element={<CookiesPage />} />
          </Routes>
        </main>
        <Footer />
      </>
    </CookieConsentProvider>
  )
}

export default App
