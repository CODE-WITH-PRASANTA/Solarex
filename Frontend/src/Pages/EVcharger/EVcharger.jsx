import React from 'react'
import EvchargerMain from '../../Components/EvchargerMain/EvchargerMain'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'

const EVcharger = () => {
  return (
    <div>
      <Breadcrumb title="EV Charger"/>
        <EvchargerMain/>
    </div>
  )
}

export default EVcharger