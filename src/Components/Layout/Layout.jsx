import React from 'react'
import Header from '../Header/Header'
import Sidebar from '../Sidebar/Sidebar'
import NotesPanel from '../NotesPanel/NotesPanel'
import QuickTasks from '../QuickTasks/QuickTasks'
import { Outlet } from 'react-router-dom'

function Layout() {
  return (
    <div>
      <Header/>
      <Outlet/>
      <Sidebar/>
      <NotesPanel/>
      <QuickTasks/>
    </div>
  )
}

export default Layout