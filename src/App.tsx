import { ToastContainer } from 'react-toastify'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LoggedInRoute from './components/protectRoutes/LoggedInRoute'
import LoggedOutRoute from './components/protectRoutes/LoggedOutRoute'
import HomeLayout from './layout/Home'
import AuthLayout from './layout/AuthLayout'
import Login from './pages/auth/Login'
import Home from './pages/Home'
import EmployeeDetails from './pages/employees/EmployeeDetails'
import Employees from './pages/employees/Employees'
import MenuScreen from './pages/MenuScreen'
import GlCreation from './pages/accounts/GlCreation'
import { menuScreenRoles, mainAccountRoles } from './components/navbar/menus'
import { windowScreens } from './components/windowScreens/windowScreenRegistry'

function App() {
  return (
    <>
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        limit={1}
        closeOnClick
        rtl={false} 
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <></>
      <BrowserRouter>
        <Routes>
          <Route element={<LoggedInRoute />}>
            <Route element={<HomeLayout />}>
              <Route path="/" element={<Home />} />
              <Route element={<LoggedInRoute roles={['owner']} />}>
                <Route path="/employees" element={<Employees />} />
                <Route path="/employees/:uuid" element={<EmployeeDetails />} />
              </Route>
              {/* These paths open a window. The provider keeps this URL and restores the page behind it. */}
              {windowScreens.map((screen) => (
                <Route key={screen.path} element={<LoggedInRoute roles={screen.roles} />}>
                  <Route path={screen.path} element={null} />
                </Route>
              ))}
              <Route element={<LoggedInRoute roles={mainAccountRoles} />}>
                <Route path="/accounts/gl-creation" element={<GlCreation />} />
              </Route>
              <Route element={<LoggedInRoute roles={menuScreenRoles} redirectTo="/employees" />}>
                <Route path="*" element={<MenuScreen />} />
              </Route>
            </Route>
          </Route>

          <Route element={<LoggedOutRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
