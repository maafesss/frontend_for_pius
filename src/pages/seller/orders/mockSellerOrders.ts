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
  status: SellerOrderWorkflowStatus
  items: SellerOrderLine[]
  totalRub: number
}

export const SELLER_ORDER_STATUS_LABELS: Record<
  SellerOrderWorkflowStatus,
  string
> = {
  awaiting_payment: 'Ожидает оплаты',
  assembly: 'Сборка',
  shipped: 'Отправлен',
  completed: 'Завершен',
}
