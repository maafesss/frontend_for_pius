/** Mock-данные для личного кабинета покупателя */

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

export const MOCK_PROFILE: BuyerProfile = {
  id: '1',
  fullName: 'Иван Петрович Сидоров',
  email: 'pokupatel@test.ru',
  phone: '+7 (999) 123-45-67',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ivan',
  addresses: [
    {
      id: 'a1',
      city: 'Москва',
      street: 'ул. Тверская',
      building: 'д. 15',
      apartment: 'кв. 42',
      postalCode: '125009',
      isDefault: true,
    },
    {
      id: 'a2',
      city: 'Москва',
      street: 'ул. Арбат',
      building: 'д. 8',
      apartment: 'офис 301',
      postalCode: '119002',
    },
  ],
}

export const MOCK_ORDERS: Order[] = [
  {
    id: 'o1',
    number: 'ORD-2024-001',
    date: '2024-03-15',
    amount: 15490,
    status: 'delivered',
    sellerName: 'ООО «Электроника Плюс»',
    items: [
      { id: 'i1', productName: 'Беспроводные наушники XM5', quantity: 1, price: 12490 },
      { id: 'i2', productName: 'Чехол для наушников', quantity: 1, price: 1500 },
      { id: 'i3', productName: 'Защитное стекло', quantity: 2, price: 750 },
    ],
  },
  {
    id: 'o2',
    number: 'ORD-2024-002',
    date: '2024-03-20',
    amount: 8990,
    status: 'in_transit',
    sellerName: 'Магазин «Книжный мир»',
    items: [
      { id: 'i4', productName: 'Книга «React в действии»', quantity: 1, price: 2490 },
      { id: 'i5', productName: 'Книга «TypeScript для профессионалов»', quantity: 1, price: 3500 },
      { id: 'i6', productName: 'Блокнот для заметок', quantity: 2, price: 1500 },
    ],
  },
  {
    id: 'o3',
    number: 'ORD-2024-003',
    date: '2024-03-22',
    amount: 3490,
    status: 'placed',
    sellerName: 'ИП Сергеев',
    items: [
      { id: 'i7', productName: 'USB-C зарядное устройство 65W', quantity: 1, price: 3490 },
    ],
  },
]

export const MOCK_FAVORITES: FavoriteProduct[] = [
  {
    id: 'f1',
    name: 'Смартфон Galaxy S24',
    price: 89990,
    imageUrl: '/images/galaxy-s24.png',
  },
  {
    id: 'f2',
    name: 'Умные часы Apple Watch',
    price: 34990,
    imageUrl: '/images/apple-watch.png',
  },
  {
    id: 'f3',
    name: 'Механическая клавиатура',
    price: 12990,
    imageUrl: '/images/mechanical-keyboard.png',
  },
  {
    id: 'f4',
    name: 'Bluetooth-колонка JBL',
    price: 4990,
    imageUrl: '/images/jbl-speaker.png',
  },
]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  delivered: 'Доставлен',
  in_transit: 'В пути',
  placed: 'Оформлен',
}
