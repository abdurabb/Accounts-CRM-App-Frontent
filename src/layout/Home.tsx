import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Content from '../components/navbar/Content'
// import Footer from '../components/navbar/Footer'
import NavBar from '../components/navbar/NavBar'
import Sidebar from '../components/navbar/Sidebar'
import WindowScreenProvider from '../components/windowScreens/WindowScreenProvider'
import { useWindowScreenManager } from '../components/windowScreens/windowScreenContext'

const HomeLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-shell min-h-svh text-ink">
      <WindowScreenProvider>
        <NavBar sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((open) => !open)} />

        <Content>
          <PageArea />
        </Content>
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        {/* <Footer /> */}
      </WindowScreenProvider>
    </div>
  )
}

function PageArea() {
  const { hasOpenWindows } = useWindowScreenManager()

  // Fit full-height pages between the top bar (4rem) and the bottom chrome.
  // --app-chrome-bottom is the menu, plus the footer while <Footer /> is rendered.
  // Open windows also take the 2.5rem window bar.
  return (
    <div
      className={`${
        hasOpenWindows
          ? '[--page-height:calc(100svh-4rem-var(--app-chrome-bottom)-2.5rem)] mb-10'
          : '[--page-height:calc(100svh-4rem-var(--app-chrome-bottom))]'
      } [&>[class*='100svh'][class*='min-h-']]:min-h-(--page-height) [&>[class*='100svh']:not([class*='min-h-'])]:h-(--page-height)`}
    >
      <Outlet />
    </div>
  )
}

export default HomeLayout
