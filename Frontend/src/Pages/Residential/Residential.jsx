import React from 'react'
import PackagesOurProcess from '../../Components/PackagesOurProcess/PackagesOurProcess'
import ResidentialMain from '../../Components/ResidentialMain/ResidentialMain'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'

const Residential = () => {
  return (
    <div>
        <Breadcrumb title="Residential" />
        <ResidentialMain/>
        <PackagesOurProcess/>
    </div>
  )
}

export default Residential