/** Типы для кабинета покупателя и заказов (без демо-данных) */

export type OrderStatus = 'delivered' | 'in_transit' | 'placed'

export interface BuyerProfile {
  id: string
  fullName: string
  email: string
  phone: string
  avatarUrl?: string
  addresses: DeliveryAddress[]
}

export interface DeliveryAddress {
  id: string
  city: string
  street: string
  building: string
  apartment?: string
  postalCode: string
  isDefault?: boolean
}

export interface OrderItem {
  id: string
  productName: string
  quantity: number
  price: number
  imageUrl?: string
}

export interface Order {
  id: string
  number: string
  date: string
  amount: number
  status: OrderStatus
  items: OrderItem[]
  sellerName: string
}

export interface FavoriteProduct {
  id: string
  name: string
  price: number
  imageUrl?: string
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  delivered: 'Доставлен',
  in_transit: 'В пути',
  placed: 'Оформлен',
}
