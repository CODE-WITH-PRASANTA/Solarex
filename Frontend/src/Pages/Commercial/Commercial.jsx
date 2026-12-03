import React from 'react'
import CommercialMain from '../../Components/ComercialMain/ComercialMain'
import CommercialTwo from '../../Components/CommercialTwo/CommercialTwo'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'

const Commercial = () => {
  return (
    <div>
      <Breadcrumb title="Commercial" />
      <CommercialMain/>
      <CommercialTwo/>
    </div>
  )
}

export default Commercial