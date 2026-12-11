import React from 'react'
import ProductMain from '../../Components/ProductMain/ProductMain'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'

const Product = () => {
  return (
    <div>
      <Breadcrumb title="Product"/>
        <ProductMain/>
    </div>
  )
}

export default Product