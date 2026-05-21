import { useEffect } from 'react'
import { useAppDispatch } from '@shared/store'
import { login, logout, setAuthGuest } from '@app/store/slices/authSlice'
import { mapApiRoleToUi } from '@shared/lib/mapApiRole'

const apiBase = import.meta.env.VITE_API_URL ?? 'http://localhost:8085'

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      dispatch(setAuthGuest())
      return
    }

    let cancelled = false

    ;(async () => {
      try {
        const res = await fetch(`${apiBase.replace(/\/$/, '')}/me/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (cancelled) return
        if (!res.ok) {
          localStorage.removeItem('token')
          dispatch(logout())
          return
        }
        const profile = (await res.json()) as { role?: string }
        dispatch(login(mapApiRoleToUi(profile.role)))
      } catch {
        if (!cancelled) {
          localStorage.removeItem('token')
          dispatch(logout())
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [dispatch])

  return <>{children}</>
}
