import { useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '@shared/store'
import {
  login as loginAction,
  logout as logoutAction,
  type UserRole,
} from '@app/store/slices/authSlice'

export function useAuth() {
  const dispatch = useAppDispatch()
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const role = useAppSelector((state) => state.auth.role)

  const login = useCallback(
    (userRole?: UserRole) => {
      dispatch(loginAction(userRole ?? 'buyer'))
    },
    [dispatch]
  )
  const logout = useCallback(() => dispatch(logoutAction()), [dispatch])

  return { isAuthenticated, role, login, logout }
}
