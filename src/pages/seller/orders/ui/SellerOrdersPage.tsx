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
import { Skeleton } from '@/components/ui/skeleton'
import { useGetSellerOrdersQuery } from '@shared/api/marketplaceApi'
import {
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

function isSellerOrderStatus(s: string): s is SellerOrderWorkflowStatus {
  return s in SELLER_ORDER_STATUS_LABELS
}

export function SellerOrdersPage() {
  const { data: apiOrders, isLoading, isError } = useGetSellerOrdersQuery()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const orders: SellerOrder[] = useMemo(() => {
    if (!apiOrders) return []
    return apiOrders.map((o) => ({
      id: o.id,
      date: o.date,
      buyerName: o.buyerName,
      status: isSellerOrderStatus(o.status) ? o.status : 'awaiting_payment',
      items: o.items.map((li) => ({ id: li.id, title: li.title, qty: li.qty })),
      totalRub: o.totalRub,
    }))
  }, [apiOrders])

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false
      if (dateFrom && o.date < dateFrom) return false
      if (dateTo && o.date > dateTo) return false
      return true
    })
  }, [orders, statusFilter, dateFrom, dateTo])

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 pb-24">
      <div>
        <h1 className="text-2xl font-bold">Управление заказами</h1>
      </div>

      {isError ? (
        <p className="text-sm text-destructive">
          Не удалось загрузить заказы. Войдите как продавец.
        </p>
      ) : null}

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

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-lg" />
          ))}
        </div>
      ) : (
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
                  <Badge variant="secondary">
                    {formatMoney(order.totalRub)}
                  </Badge>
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
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {!isLoading && filtered.length === 0 && (
        <p className="text-center text-muted-foreground">
          Нет заказов по выбранным фильтрам
        </p>
      )}
    </div>
  )
}
