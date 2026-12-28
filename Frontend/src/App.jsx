import React, { useEffect } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from 'react-router-dom'

import EnquiryPopup from './Components/EnquiryPopup/EnquiryPopup'
import Navbar from './Components/Navbar/Navbar'
import Home from './Pages/Home/Home'
import Footer from './Components/Footer/Footer'
import Topbar from './Components/Topbar/Topbar'
import FloatingIcons from './Components/FloatingIcons/FloatingIcons'
import Breadcrumb from './Components/Breadcrumb/Breadcrumb'
import About from './Pages/About/About'
import Contact from './Pages/Contact/Contact'
import Faq from './Pages/Faq/Faq'

import Solarinstallation from './Components/Solarinstallation/Solarinstallation'
import Solarmaintainance from './Components/Solarmaintainance/Solarmaintainance'

import Ourteam from './Pages/Ourteam/Ourteam'
import TermandconditionMain from './Components/TermandconditionMain/TermandconditionMain'
import Privicypolicy from './Components/Privicypolicy/Privicypolicy'
import TeamDetails from './Pages/TeamDetails/TeamDetails'

import Commercial from './Pages/Commercial/Commercial'
import Residential from './Pages/Residential/Residential'
import Blog from './Pages/Blog/Blog'
import Blogdetails from './Components/Blogdetails/Blogdetails'
import Gallary from './Pages/Gallary/Gallary'
import Product from './Pages/Product/Product'
import EVcharger from './Pages/EVcharger/EVcharger'

// Scroll to top whenever route changes
const ScrollToTop = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    })
  }, [pathname])

  return null
}

const App = () => {
  return (
    <BrowserRouter>

      {/* Enquiry popup on open */}
      <EnquiryPopup />

      <ScrollToTop />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh'
        }}
      >

        {/* Topbar */}
        <Topbar />

        {/* Navbar */}
        <Navbar />

        {/* Page Content */}
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/breadcrumb" element={<Breadcrumb />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/packages/residential" element={<Residential />} />
            <Route path="/packages/commercial" element={<Commercial />} />
            <Route path="/faq" element={<Faq />} />

            <Route path="/services/solar-panel-installation" element={<Solarinstallation />} />
            <Route path="/services/solar-maintenance" element={<Solarmaintainance />} />

            <Route path="/our-team" element={<Ourteam />} />

            <Route path="/terms" element={<TermandconditionMain />} />
            <Route path="/privacy-policy" element={<Privicypolicy />} />

            <Route path="/team-details" element={<TeamDetails />} />
             <Route path="/blog" element={<Blog/>} />
             <Route path="/blog/:slug" element={<Blogdetails/>} />
             <Route path="/blog-details" element={<Blogdetails/>} />


             <Route path="/gallery" element={<Gallary/>} />
             <Route path="/product" element={<Product/>} />
             <Route path="/services/ev-charging" element={<EVcharger/>} />
          </Routes>
        </main>

        {/* Footer */}
        <Footer />

        {/* Floating Icons */}
        <FloatingIcons />

      </div>

    </BrowserRouter>
  )
}

export default App