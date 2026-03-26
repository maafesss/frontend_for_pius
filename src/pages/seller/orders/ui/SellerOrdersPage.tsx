import { useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { postOrderStatusUpdate } from '@shared/api/sellerMockApi'
import { SellerSupportChat } from '@widgets/seller'
import {
  INITIAL_SELLER_ORDERS,
  SELLER_ORDER_STATUS_LABELS,
  type SellerOrder,
  type SellerOrderWorkflowStatus,
} from '../mockSellerOrders'

type StatusFilter = 'all' | SellerOrderWorkflowStatus

function formatMoney(n: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(n)
}

export function SellerOrdersPage() {
  const [orders, setOrders] = useState<SellerOrder[]>(INITIAL_SELLER_ORDERS)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false
      if (dateFrom && o.date < dateFrom) return false
      if (dateTo && o.date > dateTo) return false
      return true
    })
  }, [orders, statusFilter, dateFrom, dateTo])

  const handleStatusChange = async (orderId: string, next: SellerOrderWorkflowStatus) => {
    const label = SELLER_ORDER_STATUS_LABELS[next]
    await postOrderStatusUpdate(orderId, label)
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: next } : o))
    )
    alert(`Статус заказа ${orderId} изменён на «${label}» (мок POST)`)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 pb-24">
      <div>
        <h1 className="text-2xl font-bold">Управление заказами</h1>
        <p className="text-muted-foreground">Фильтры и смена статуса заказов</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Фильтры</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="space-y-2 sm:min-w-[200px]">
            <Label>Статус</Label>
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as StatusFilter)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Все" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все</SelectItem>
                <SelectItem value="awaiting_payment">Ожидает оплаты</SelectItem>
                <SelectItem value="assembly">Сборка</SelectItem>
                <SelectItem value="shipped">Отправлен</SelectItem>
                <SelectItem value="completed">Завершен</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="date-from">Дата с</Label>
            <Input
              id="date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date-to">Дата по</Label>
            <Input
              id="date-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <ul className="space-y-4">
        {filtered.map((order) => (
          <li key={order.id}>
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-lg">{order.id}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {new Date(order.date).toLocaleDateString('ru-RU')} ·{' '}
                    {order.buyerName}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
                  <Badge variant="secondary">{formatMoney(order.totalRub)}</Badge>
                  <div className="w-[200px]">
                    <Select
                      value={order.status}
                      onValueChange={(v) =>
                        handleStatusChange(order.id, v as SellerOrderWorkflowStatus)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(SELLER_ORDER_STATUS_LABELS) as SellerOrderWorkflowStatus[]).map(
                          (key) => (
                            <SelectItem key={key} value={key}>
                              {SELLER_ORDER_STATUS_LABELS[key]}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="font-medium text-foreground">Состав заказа</p>
                  <ul className="mt-1 list-inside list-disc text-muted-foreground">
                    {order.items.map((line) => (
                      <li key={line.id}>
                        {line.title} × {line.qty}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-foreground">Адрес доставки</p>
                  <p className="text-muted-foreground">{order.address}</p>
                </div>
                <div>
                  <p className="font-medium text-foreground">Комментарий покупателя</p>
                  <p className="text-muted-foreground">
                    {order.comment || '—'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      {filtered.length === 0 && (
        <p className="text-center text-muted-foreground">Нет заказов по выбранным фильтрам</p>
      )}

      <SellerSupportChat />
    </div>
  )
}
