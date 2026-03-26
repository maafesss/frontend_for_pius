/** Моковый API для аналитики и данных продавца */

import { getCatalogProductById } from '@shared/config/allCatalogProducts'
import type { CatalogProduct } from '@shared/config/newProducts'

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

export interface SellerKpi {
  revenueToday: number
  ordersCount: number
  avgCheck: number
  productViews: number
}

export interface SalesDayPoint {
  day: string
  sales: number
}

export interface CategorySlice {
  name: string
  value: number
  fill: string
}

export type DashboardOrderStatus = 'Pending' | 'Shipped' | 'Delivered'

export function dashboardOrderStatusLabel(status: DashboardOrderStatus): string {
  switch (status) {
    case 'Pending':
      return 'В обработке'
    case 'Shipped':
      return 'Отправлен'
    case 'Delivered':
      return 'Доставлен'
  }
}

export interface DashboardRecentOrder {
  id: string
  buyerName: string
  amount: number
  status: DashboardOrderStatus
}

export type SellerPopularProduct = CatalogProduct & { stock: number }

export async function fetchSellerKpi(): Promise<SellerKpi> {
  await delay(450)
  return {
    revenueToday: 127_450,
    ordersCount: 28,
    avgCheck: 4_551,
    productViews: 2_841,
  }
}

export async function fetchSalesLast7Days(): Promise<SalesDayPoint[]> {
  await delay(400)
  return [
    { day: 'Пн', sales: 12_000 },
    { day: 'Вт', sales: 19_500 },
    { day: 'Ср', sales: 15_200 },
    { day: 'Чт', sales: 22_100 },
    { day: 'Пт', sales: 28_400 },
    { day: 'Сб', sales: 31_200 },
    { day: 'Вс', sales: 18_900 },
  ]
}

export async function fetchCategoryDistribution(): Promise<CategorySlice[]> {
  await delay(350)
  return [
    { name: 'Электроника', value: 45, fill: 'hsl(45 93% 47%)' },
    { name: 'Дом и быт', value: 32, fill: 'hsl(32 92% 52%)' },
    { name: 'Аксессуары', value: 23, fill: 'hsl(199 89% 48%)' },
  ]
}

export async function fetchDashboardRecentOrders(): Promise<DashboardRecentOrder[]> {
  await delay(300)
  return [
    { id: '1', buyerName: 'Анна Смирнова', amount: 8_990, status: 'Delivered' },
    { id: '2', buyerName: 'Дмитрий Козлов', amount: 3_450, status: 'Shipped' },
    { id: '3', buyerName: 'Елена Волкова', amount: 12_100, status: 'Pending' },
    { id: '4', buyerName: 'Игорь Петров', amount: 2_190, status: 'Delivered' },
    { id: '5', buyerName: 'Мария Орлова', amount: 15_600, status: 'Shipped' },
  ]
}

export async function fetchPopularProducts(): Promise<SellerPopularProduct[]> {
  await delay(380)
  const rows: { catalogId: string; stock: number }[] = [
    { catalogId: 'home-1', stock: 42 },
    { catalogId: 'new-1', stock: 18 },
    { catalogId: 'new-2', stock: 64 },
    { catalogId: 'new-3', stock: 9 },
  ]
  return rows.map(({ catalogId, stock }) => {
    const product = getCatalogProductById(catalogId)
    if (!product) {
      throw new Error(`Unknown catalog product: ${catalogId}`)
    }
    return { ...product, stock }
  })
}

export async function postOrderStatusUpdate(orderId: string, status: string): Promise<void> {
  await delay(400)
  if (import.meta.env.DEV) {
    console.info('[mock POST] order', orderId, '->', status)
  }
}
