import React from 'react'
import TeamDetailsMain from '../../Components/TeamDetailsMain/TeamDetailsMain'
import Breadcrumb from '../../Components/Breadcrumb/Breadcrumb'
import TeamDetailsTwo from '../../Components/TeamDetailsTwo/TeamDetailsTwo'

const TeamDetails = () => {
  return (
    <div>
        <Breadcrumb title="Team Details"/>
        <TeamDetailsMain/> 
        <TeamDetailsTwo/>
        </div>
  )
}

export default TeamDetails