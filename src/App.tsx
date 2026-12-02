import { ToastContainer } from 'react-toastify'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LoggedInRoute from './components/protectRoutes/LoggedInRoute'
import LoggedOutRoute from './components/protectRoutes/LoggedOutRoute'
import HomeLayout from './layout/Home'
import Login from './pages/auth/Login'
import Home from './pages/Home'
import EmployeeDetails from './pages/employees/EmployeeDetails'
import Employees from './pages/employees/Employees'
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
      <BrowserRouter>
        <Routes>
          <Route element={<LoggedInRoute />}>
            <Route element={<HomeLayout />}>
              <Route path="/" element={<Home />} />
              <Route element={<LoggedInRoute roles={['owner']} />}>
                <Route path="/employees" element={<Employees />} />
                <Route path="/employees/:uuid" element={<EmployeeDetails />} />
              </Route>
            </Route>
          </Route>

          <Route element={<LoggedOutRoute />}>
            <Route path="/login" element={<Login />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
