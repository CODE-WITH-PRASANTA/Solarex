
import React, { useEffect } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from 'react-router-dom'

import Navbar from './Components/Navbar/Navbar'
import Home from './Pages/Home/Home'
import Footer from './Components/Footer/Footer'
import Topbar from './Components/Topbar/Topbar'
import FloatingIcons from './Components/FloatingIcons/FloatingIcons'
import Breadcrumb from './Components/Breadcrumb/Breadcrumb'
import About from './Pages/About/About'
import Contact from './Pages/Contact/Contact'
import Packages from './Pages/Packages/Packages'
import Faq from './Pages/Faq/Faq'
import PackagesOurProcess from './Components/PackagesOurProcess/PackagesOurProcess'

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
            <Route path="/breadcrumb" element={<Breadcrumb/>} />
            <Route path="/about" element={<About/>} />
            <Route path="/contact" element={<Contact/>} />
            <Route path="/packages" element={<Packages/>} />
            <Route path="/faq" element={<Faq/>} />
            <Route path="/packages" element={<PackagesOurProcess/>} />

          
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
