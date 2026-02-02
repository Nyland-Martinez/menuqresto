import { useAppSelector } from '../lib/hooks'
import { selectLogged, selectRole } from '../lib/features/users/userSlice'
import { Navigate } from 'react-router-dom'

const RoleProtectedRoute = ({ children, allowedRoles }) => {
  const isLogged = useAppSelector(selectLogged)
  const userRole = useAppSelector(selectRole)

  if (!isLogged) return <Navigate to="/home" replace />
  if (!allowedRoles.includes(userRole)) return <Navigate to="/home" replace />

  return children
}

export default RoleProtectedRoute;

