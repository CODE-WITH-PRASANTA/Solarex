import React from 'react'
import OurteamMain from '../../Components/OurteamMain/OurteamMain'
import OurteamTwo from '../../Components/OurteamTwo/OurteamTwo'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'

const Ourteam = () => {
  return (
    <div>
      <Breadcrumb title="Our Team" />
        <OurteamMain/>
        <OurteamTwo/>
    </div>
  )
}

export default Ourteam