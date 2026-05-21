export const ROUTES = {
  HOME: '/',
  NEW: '/new',
  LOGIN: '/login',
  ABOUT: '/about',
  DASHBOARD: '/dashboard',
  SETTINGS: '/settings',
  CART: '/cart',
  PAYMENT_RETURN: '/payment/return',
  /** Панель продавца */
  SELLER: '/seller',
  SELLER_ORDERS: '/seller/orders',
  /** Новинки в контексте продавца (та же страница, что /new, но под /seller) */
  SELLER_NEW: '/seller/new',
} as const
