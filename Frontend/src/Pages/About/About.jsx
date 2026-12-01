
import React from 'react'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'
import AboutMain from '../../Components/AboutMain/AboutMain'
import AboutOurCore from '../../Components/AboutOurCore/AboutOurCore'

const About = () => {
  return (
    <>
      {/* Breadcrumb Section */}
      <Breadcrumb title="About Us" />

      {/* About Page Content */}
      <section className="about-section">
       
       <AboutMain/>
       <AboutOurCore/>
      </section>
    </>
  )
}

export default About
