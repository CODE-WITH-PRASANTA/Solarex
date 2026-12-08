import React from 'react'
import GallaryMain from '../../Components/GallaryMain/GallaryMain'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'

const Gallary = () => {
  return (
    <div>
      <Breadcrumb tiutle="Gallery" />
        <GallaryMain/>
    </div>
  )
}

export default Gallary