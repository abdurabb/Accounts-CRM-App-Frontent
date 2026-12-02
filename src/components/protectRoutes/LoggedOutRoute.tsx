import { Navigate, Outlet } from 'react-router-dom'
import { selectAuth } from '../../redux/auth/authSlice'
import { useAppSelector } from '../../redux/hooks'

const LoggedOutRoute = () => {
  const { accessToken } = useAppSelector(selectAuth)

  if (accessToken) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default LoggedOutRoute
