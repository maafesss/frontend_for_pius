import { useCallback } from 'react'
import { baseApi } from '@shared/api/baseApi'
import { useAppDispatch, useAppSelector } from '@shared/store'
import {
  login as loginAction,
  logout as logoutAction,
  type UserRole,
} from '@app/store/slices/authSlice'

export function useAuth() {
  const dispatch = useAppDispatch()
  const authStatus = useAppSelector((state) => state.auth.authStatus)
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const role = useAppSelector((state) => state.auth.role)

  const login = useCallback(
    (userRole?: UserRole) => {
      dispatch(loginAction(userRole ?? 'buyer'))
    },
    [dispatch]
  )
  const logout = useCallback(() => {
    localStorage.removeItem('token')
    dispatch(baseApi.util.resetApiState())
    dispatch(logoutAction())
  }, [dispatch])

  return { authStatus, isAuthenticated, role, login, logout }
}
