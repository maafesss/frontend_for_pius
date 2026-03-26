import type { ComponentType } from 'react'
import { ProtectedBuyerRoute } from './ui/ProtectedBuyerRoute'

/**
 * HOC: оборачивает страницу в проверку роли покупателя.
 * Продавец будет перенаправлен в /seller.
 */
export function withBuyerOnly<P extends object>(Component: ComponentType<P>) {
  return function BuyerGuardedPage(props: P) {
    return (
      <ProtectedBuyerRoute>
        <Component {...props} />
      </ProtectedBuyerRoute>
    )
  }
}
