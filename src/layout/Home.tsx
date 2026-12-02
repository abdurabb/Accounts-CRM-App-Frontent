import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Content from '../components/navbar/Content'
import NavBar from '../components/navbar/NavBar'
import Sidebar from '../components/navbar/Sidebar'

const HomeLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div
      className="min-h-svh bg-[#f3efe6] text-[#1c1915]"
      style={{ fontFamily: '"Manrope", sans-serif' }}
    >
      <NavBar sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((open) => !open)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <Content>
        <Outlet />
      </Content>
    </div>
  )
}

export default HomeLayout
