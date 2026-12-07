import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { selectAuth } from '../../redux/auth/authSlice'
import type { UserRole } from '../../types/auth'
import { useAppSelector } from '../../redux/hooks'

type LoggedInRouteProps = {
  roles?: readonly UserRole[]
  redirectTo?: string
}

const LoggedInRoute = ({ roles, redirectTo = '/' }: LoggedInRouteProps) => {
  const location = useLocation()
  const { accessToken, role } = useAppSelector(selectAuth)

  if (!accessToken) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (roles && (!role || !roles.includes(role))) {
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}

export default LoggedInRoute
