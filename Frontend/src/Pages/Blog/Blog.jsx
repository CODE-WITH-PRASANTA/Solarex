import React from 'react'
import BlogMain from '../../Components/BlogMain/BlogMain'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'

const Blog = () => {
  return (
    <div>
      <Breadcrumb tiutle="Blog" />
        <BlogMain/>
        
    </div>
  )
}

export default Blog