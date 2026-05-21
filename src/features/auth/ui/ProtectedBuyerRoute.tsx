import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../model/useAuth'
import { AuthLoadingGate } from './AuthLoadingGate'
import { ROUTES } from '@shared/config/routes'

interface ProtectedBuyerRouteProps {
  children: React.ReactNode
}

/** Только покупатель. Продавец перенаправляется в панель продавца. */
export function ProtectedBuyerRoute({ children }: ProtectedBuyerRouteProps) {
  const { authStatus, isAuthenticated, role } = useAuth()
  const location = useLocation()

  if (authStatus === 'unknown') {
    return <AuthLoadingGate>{null}</AuthLoadingGate>
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  if (role === 'seller') {
    return <Navigate to={ROUTES.SELLER} replace />
  }

  return <>{children}</>
}
