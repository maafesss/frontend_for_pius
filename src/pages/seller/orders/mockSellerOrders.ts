export type SellerOrderWorkflowStatus =
  | 'awaiting_payment'
  | 'assembly'
  | 'shipped'
  | 'completed'

export interface SellerOrderLine {
  id: string
  title: string
  qty: number
}

export interface SellerOrder {
  id: string
  date: string
  buyerName: string
  address: string
  comment: string
  status: SellerOrderWorkflowStatus
  items: SellerOrderLine[]
  totalRub: number
}

export const SELLER_ORDER_STATUS_LABELS: Record<SellerOrderWorkflowStatus, string> = {
  awaiting_payment: 'Ожидает оплаты',
  assembly: 'Сборка',
  shipped: 'Отправлен',
  completed: 'Завершен',
}

export const INITIAL_SELLER_ORDERS: SellerOrder[] = [
  {
    id: 'SO-1042',
    date: '2025-03-20',
    buyerName: 'Ольга Никитина',
    address: 'г. Москва, ул. Ленина, д. 12, кв. 45',
    comment: 'Позвоните за час до доставки',
    status: 'assembly',
    totalRub: 15_490,
    items: [
      { id: '1', title: 'Наушники XM5', qty: 1 },
      { id: '2', title: 'Чехол силиконовый', qty: 2 },
    ],
  },
  {
    id: 'SO-1041',
    date: '2025-03-19',
    buyerName: 'Павел Соколов',
    address: 'г. Санкт-Петербург, пр. Невский, д. 100',
    comment: '',
    status: 'awaiting_payment',
    totalRub: 7_990,
    items: [{ id: '1', title: 'Умная колонка', qty: 1 }],
  },
  {
    id: 'SO-1040',
    date: '2025-03-18',
    buyerName: 'Наталья Ким',
    address: 'г. Казань, ул. Баумана, д. 58, офис 3',
    comment: 'Оставить у двери',
    status: 'shipped',
    totalRub: 4_120,
    items: [
      { id: '1', title: 'Зарядка USB-C 65W', qty: 1 },
      { id: '2', title: 'Кабель Type-C', qty: 3 },
    ],
  },
  {
    id: 'SO-1039',
    date: '2025-03-15',
    buyerName: 'Артём Власов',
    address: 'г. Екатеринбург, ул. Мира, д. 21',
    comment: '',
    status: 'completed',
    totalRub: 14_990,
    items: [{ id: '1', title: 'Электронная книга', qty: 1 }],
  },
]
