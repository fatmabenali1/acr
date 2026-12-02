import './App.css'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import CookieConsentProvider from './components/CookieConsentProvider.jsx'
import AnimatedRoutes from './components/transitions/AnimatedRoutes.jsx'

function App() {
  return (
    <CookieConsentProvider>
      <>
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar />
        <main id="main">
          <AnimatedRoutes />
        </main>
        <Footer />
      </>
    </CookieConsentProvider>
  )
}

export default App
