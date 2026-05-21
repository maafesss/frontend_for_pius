import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../model/useAuth'
import { AuthLoadingGate } from './AuthLoadingGate'
import { ROUTES } from '@shared/config/routes'

/** Только продавец. Покупатель — на главную. Гость — на вход. */
export function ProtectedSellerRoute() {
  const { authStatus, isAuthenticated, role } = useAuth()
  const location = useLocation()

  if (authStatus === 'unknown') {
    return <AuthLoadingGate>{null}</AuthLoadingGate>
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  if (role !== 'seller') {
    return <Navigate to={ROUTES.HOME} replace />
  }

  return <Outlet />
}
