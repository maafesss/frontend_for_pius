export const ROUTES = {
  HOME: '/',
  NEW: '/new',
  LOGIN: '/login',
  ABOUT: '/about',
  DASHBOARD: '/dashboard',
  SETTINGS: '/settings',
  CART: '/cart',
  /** Панель продавца */
  SELLER: '/seller',
  SELLER_ORDERS: '/seller/orders',
  SELLER_SETTINGS: '/seller/settings',
  /** Новинки в контексте продавца (та же страница, что /new, но под /seller) */
  SELLER_NEW: '/seller/new',
} as const
