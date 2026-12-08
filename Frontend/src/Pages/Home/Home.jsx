import React from 'react'
import HomeMain from '../../Components/HomeMain/HomeMain'
import HomeMainTwo from '../../Components/HomeMainTwo/HomeMainTwo'
import HomeService from '../../Components/HomeService/HomeService'
import HomeCalculator from '../../Components/HomeCalculator/HomeCalculator'
import HomeAbout from '../../Components/HomeAbout/HomeAbout'
import HomeTestimonial from '../../Components/HomeTestimonial/HomeTestimonial'
import HomeGallery from '../../Components/HomeGallery/HomeGallery'
import Homelatestblog from '../../Components/Homelatestblog/Homelatestblog'

const Home = () => {
  return (
    <div>
        <HomeMain/>
        <HomeAbout/>
        <HomeMainTwo/>
        <HomeService/>
        <HomeGallery/>
        <HomeCalculator/>
        <Homelatestblog/>
        <HomeTestimonial/>
    </div>
  )
}

export default Home