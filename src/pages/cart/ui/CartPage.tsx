import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ROUTES } from '@shared/config/routes'
import { useAppDispatch, useAppSelector } from '@shared/store'
import { addBuyerOrder } from '@app/store/slices/buyerOrdersSlice'
import {
  removeFromCart,
  removeManyFromCart,
  selectAllPayment,
  deselectAllPayment,
  togglePaymentSelected,
} from '@app/store/slices/cartSlice'
import { ShoppingCart, Trash2 } from 'lucide-react'
import { CartCheckoutDialog } from './CartCheckoutDialog'
import type { Order } from '@shared/config/mockData'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  }).format(price)
}

export function CartPage() {
  const dispatch = useAppDispatch()
  const items = useAppSelector((s) => s.cart.items)
  const paymentSelectedIds = useAppSelector((s) => s.cart.paymentSelectedIds)
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const selectedItems = useMemo(
    () => items.filter((i) => paymentSelectedIds.includes(i.id)),
    [items, paymentSelectedIds]
  )
  const selectedTotal = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.price, 0),
    [selectedItems]
  )
  const totalAll = useMemo(
    () => items.reduce((sum, i) => sum + i.price, 0),
    [items]
  )

  const handleCheckoutComplete = (order: Order, paidItemIds: string[]) => {
    dispatch(addBuyerOrder(order))
    dispatch(removeManyFromCart(paidItemIds))
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-0 sm:px-1">
        <h1 className="text-xl font-bold sm:text-2xl">Корзина</h1>
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-4 px-4 py-12 text-center sm:py-16">
            <ShoppingCart className="h-14 w-14 text-muted-foreground/50 sm:h-16 sm:w-16" />
            <p className="text-muted-foreground">Корзина пока пуста</p>
            <Button asChild>
              <Link to={ROUTES.NEW}>Перейти к новинкам</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-0 pb-28 sm:px-1 sm:pb-8">
      <h1 className="text-xl font-bold sm:text-2xl">Корзина</h1>
      <p className="mb-4 text-sm text-muted-foreground sm:mb-6 sm:text-base">
        Товаров: {items.length}
      </p>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        <p className="text-sm font-medium text-foreground">Выбор к оплате</p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => dispatch(selectAllPayment())}
          >
            Выбрать товары (все)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => dispatch(deselectAllPayment())}
          >
            Снять выбор
          </Button>
        </div>
      </div>

      <ul className="space-y-3 sm:space-y-4">
        {items.map((item) => {
          const checked = paymentSelectedIds.includes(item.id)
          return (
            <li key={item.id}>
              <Card>
                <CardContent className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
                  <label className="flex cursor-pointer items-start gap-3 sm:items-center">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 shrink-0 rounded border-input text-primary focus:ring-ring sm:mt-0"
                      checked={checked}
                      onChange={() => dispatch(togglePaymentSelected(item.id))}
                      aria-label={`Выбрать ${item.title}`}
                    />
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted sm:h-24 sm:w-24">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </label>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium leading-snug">{item.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {item.description}
                    </p>
                    <p className="mt-2 font-semibold text-primary">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="shrink-0 self-end sm:self-center"
                    onClick={() => dispatch(removeFromCart(item.id))}
                    aria-label="Удалить из корзины"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </li>
          )
        })}
      </ul>

      <div className="mt-6 hidden items-center justify-between rounded-lg border bg-card p-4 sm:flex">
        <span className="text-lg font-semibold">Всего в корзине</span>
        <span className="text-xl font-bold text-primary">
          {formatPrice(totalAll)}
        </span>
      </div>

      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-4 py-3 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] backdrop-blur supports-[backdrop-filter]:bg-background/90 sm:static sm:z-0 sm:mt-6 sm:rounded-lg sm:border sm:shadow-none sm:backdrop-blur-0"
        role="region"
        aria-label="К оплате"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-muted-foreground sm:text-sm">
              К оплате (выбрано)
            </p>
            <p className="text-lg font-bold text-primary tabular-nums sm:text-xl">
              {formatPrice(selectedTotal)}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                · {selectedItems.length} шт.
              </span>
            </p>
          </div>
          <Button
            type="button"
            className="w-full shrink-0 sm:w-auto sm:min-w-[200px]"
            disabled={selectedItems.length === 0}
            onClick={() => setCheckoutOpen(true)}
          >
            К оплате
          </Button>
        </div>
      </div>

      <CartCheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        items={selectedItems}
        total={selectedTotal}
        onComplete={handleCheckoutComplete}
      />
    </div>
  )
}
