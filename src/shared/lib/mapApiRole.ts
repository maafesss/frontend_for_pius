import type { MeProfile } from '@shared/api/marketplaceApi'
import type { UserRole } from '@app/store/slices/authSlice'

export function mapApiRoleToUi(
  role: MeProfile['role'] | string | undefined
): UserRole {
  return role === 'SELLER' ? 'seller' : 'buyer'
}
