import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') return fallback
  const err = error as FetchBaseQueryError
  if (!('status' in err)) return fallback

  if (err.data) {
    if (typeof err.data === 'string' && err.data.trim()) {
      return err.data.trim()
    }
    if (typeof err.data === 'object' && err.data !== null) {
      const d = err.data as Record<string, unknown>
      if (typeof d.message === 'string' && d.message.trim()) {
        return d.message.trim()
      }
      if (typeof d.detail === 'string' && d.detail.trim()) {
        return d.detail.trim()
      }
      if (typeof d.error === 'string' && d.error.trim()) {
        return d.error.trim()
      }
    }
  }

  if (err.status === 401) {
    return 'Войдите в аккаунт и повторите оформление заказа.'
  }
  if (err.status === 403) {
    return 'Доступ запрещён. Проверьте вход в аккаунт (токен в localStorage).'
  }
  if (err.status === 503) {
    return 'Онлайн-оплата временно недоступна. Выберите «Оплата при получении» или повторите позже.'
  }

  return fallback
}
