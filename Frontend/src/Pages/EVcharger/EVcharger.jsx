import React from 'react'
import EvchargerMain from '../../Components/EvchargerMain/EvchargerMain'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'
import EVcalculator from '../../Components/EVcalculator/EVcalculator'

const EVcharger = () => {
  return (
    <div>
      <Breadcrumb title="EV Charger"/>
        <EvchargerMain/>
        <EVcalculator/>
    </div>
  )
}

export default EVcharger