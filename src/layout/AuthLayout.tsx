import { Outlet } from 'react-router-dom'
import Footer from '../components/navbar/Footer'
import AuthNavbar from '../components/navbar/AuthNavbar'

const AuthLayout = () => {
  return (
    <div className="app-shell min-h-svh text-ink">
      <AuthNavbar />
      <div className="min-h-svh pt-16 pb-12">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}

export default AuthLayout
