import { useLayoutEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'
import { transition } from '../../data/transition.js'
import AboutPage from '../../pages/AboutPage.jsx'
import CookiesPage from '../../pages/CookiesPage.jsx'
import FleetPage from '../../pages/FleetPage.jsx'
import PaymentPage from '../../pages/PaymentPage.jsx'
import PrivacyPolicyPage from '../../pages/PrivacyPolicyPage.jsx'
import QuotePage from '../../pages/QuotePage.jsx'
import RentalConditionsPage from '../../pages/RentalConditionsPage.jsx'
import ReviewsPage from '../../pages/ReviewsPage.jsx'
import VehicleDetailPage from '../../pages/VehicleDetailPage.jsx'
import Allocation from '../Allocation.jsx'
import ContactPage from '../ContactPage.jsx'
import Details from '../Details.jsx'
import Engineering from '../Engineering.jsx'
import FaqPage from '../FaqPage.jsx'
import Gallery from '../Gallery.jsx'
import Hero from '../Hero.jsx'
import LocationDetailPage from '../LocationDetailPage.jsx'
import LocationsPage from '../LocationsPage.jsx'
import Stats from '../Stats.jsx'
import Testimonial from '../Testimonial.jsx'
import PageTransition from './PageTransition.jsx'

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

function getRouteKey(pathname) {
  return pathname.startsWith('/reviews') ? '/reviews' : pathname
}

function getPageTitle(pathname) {
  if (pathname.startsWith('/reviews/')) return transition.titles['/reviews/:platform']
  if (pathname.startsWith('/fleet/')) return transition.titles['/fleet/:id']
  if (pathname.startsWith('/locations/')) return transition.titles['/locations/:slug']
  return transition.titles[pathname] || transition.titles['/']
}

function focusMainHeading() {
  const heading = document.querySelector('#main h1, #main .section-title h2, #main h2')
  if (!heading) return

  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}

function AnimatedRoutes() {
  const location = useLocation()
  const [hasNavigated, setHasNavigated] = useState(false)
  const [focusAfterReveal, setFocusAfterReveal] = useState(false)
  const routeKey = getRouteKey(location.pathname)
  const initialLoad = location.key === 'default' && !hasNavigated

  useLayoutEffect(() => {
    document.title = `${getPageTitle(location.pathname)} | ACR Car Rental`
  }, [location.pathname])

  const handleExitComplete = () => {
    window.scrollTo(0, 0)
    setHasNavigated(true)
    setFocusAfterReveal(true)
  }

  const handleRevealed = () => {
    focusMainHeading()
    setFocusAfterReveal(false)
  }

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={handleExitComplete}
    >
      <PageTransition
        key={routeKey}
        initialLoad={initialLoad}
        title={getPageTitle(location.pathname)}
        focusAfterReveal={focusAfterReveal}
        onRevealed={handleRevealed}
      >
        <Routes location={location}>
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
      </PageTransition>
    </AnimatePresence>
  )
}

export default AnimatedRoutes
