import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Content from '../components/navbar/Content'
import Footer from '../components/navbar/Footer'
import NavBar from '../components/navbar/NavBar'
import Sidebar from '../components/navbar/Sidebar'

const HomeLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div
      className="app-shell min-h-svh text-ink"
      style={{ fontFamily: '"Manrope", sans-serif' }}
    >
      <NavBar sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((open) => !open)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <Content>
        <Outlet />
      </Content>
      <Footer />
    </div>
  )
}

export default HomeLayout
