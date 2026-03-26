import { useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { CartItem } from '@app/store/slices/cartSlice'
import type { Order, OrderItem } from '@shared/config/mockData'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  }).format(price)
}

export type PaymentTiming = 'now' | 'on_delivery'

export type SavedCard = {
  id: string
  last4: string
  holder: string
}

type CartCheckoutDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: CartItem[]
  total: number
  onComplete: (order: Order, paidItemIds: string[]) => void
}

function buildOrder(
  items: CartItem[],
  total: number,
  timing: PaymentTiming
): { order: Order; paidItemIds: string[] } {
  const ts = Date.now()
  const date = new Date().toISOString().slice(0, 10)
  const orderItems: OrderItem[] = items.map((it, i) => ({
    id: `pay-${ts}-${i}`,
    productName: it.title,
    quantity: 1,
    price: it.price,
    imageUrl: it.image,
  }))
  const order: Order = {
    id: `o-pay-${ts}`,
    number: `ORD-${new Date().getFullYear()}-${String(ts).slice(-6)}`,
    date,
    amount: total,
    status: timing === 'now' ? 'in_transit' : 'placed',
    sellerName: 'Магазин «ВАМ»',
    items: orderItems,
  }
  return { order, paidItemIds: items.map((i) => i.id) }
}

export function CartCheckoutDialog({
  open,
  onOpenChange,
  items,
  total,
  onComplete,
}: CartCheckoutDialogProps) {
  const formId = useId()
  const [timing, setTiming] = useState<PaymentTiming>('on_delivery')
  const [cards, setCards] = useState<SavedCard[]>([])
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [cardFormOpen, setCardFormOpen] = useState(false)
  const [cardNumber, setCardNumber] = useState('')
  const [cardHolder, setCardHolder] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvc, setCardCvc] = useState('')
  const [cardError, setCardError] = useState<string | null>(null)
  const [payError, setPayError] = useState<string | null>(null)

  const digits = (s: string) => s.replace(/\D/g, '')

  const handleAddCard = (e: FormEvent) => {
    e.preventDefault()
    setCardError(null)
    const num = digits(cardNumber)
    if (num.length < 16) {
      setCardError('Введите 16 цифр номера карты')
      return
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
      setCardError('Срок: ММ/ГГ')
      return
    }
    if (digits(cardCvc).length < 3) {
      setCardError('Введите CVC (3 цифры)')
      return
    }
    if (!cardHolder.trim()) {
      setCardError('Укажите имя на карте')
      return
    }
    const id = `card-${crypto.randomUUID()}`
    const last4 = num.slice(-4)
    setCards((prev) => [...prev, { id, last4, holder: cardHolder.trim() }])
    setSelectedCardId(id)
    setCardNumber('')
    setCardHolder('')
    setCardExpiry('')
    setCardCvc('')
    setCardFormOpen(false)
  }

  const handlePay = () => {
    setPayError(null)
    if (items.length === 0) {
      setPayError('Нет товаров к оплате')
      return
    }
    if (timing === 'now' && !selectedCardId) {
      setPayError('Выберите карту или добавьте новую')
      return
    }
    const { order, paidItemIds } = buildOrder(items, total, timing)
    onComplete(order, paidItemIds)
    onOpenChange(false)
    setPayError(null)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[min(90dvh,720px)] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Оплата заказа</DialogTitle>
            <DialogDescription className="text-left">
              Проверьте состав и способ оплаты
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium">Товары к оплате</p>
              <ul className="max-h-40 space-y-2 overflow-y-auto rounded-md border p-2 text-sm">
                {items.map((it) => (
                  <li key={it.id} className="flex justify-between gap-2">
                    <span className="line-clamp-1">{it.title}</span>
                    <span className="shrink-0 tabular-nums">{formatPrice(it.price)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-right text-lg font-bold text-primary">
                Итого: {formatPrice(total)}
              </p>
            </div>

            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium">Способ оплаты</legend>
              <label className="flex cursor-pointer items-center gap-2 rounded-md border p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input
                  type="radio"
                  name="pay-timing"
                  className="h-4 w-4"
                  checked={timing === 'now'}
                  onChange={() => setTiming('now')}
                />
                <span>Оплатить сейчас картой онлайн</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-md border p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input
                  type="radio"
                  name="pay-timing"
                  className="h-4 w-4"
                  checked={timing === 'on_delivery'}
                  onChange={() => setTiming('on_delivery')}
                />
                <span>Оплата при получении</span>
              </label>
            </fieldset>

            {timing === 'now' ? (
              <div className="space-y-3 rounded-md border p-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-medium">Карта</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => setCardFormOpen(true)}>
                    Добавить карту
                  </Button>
                </div>
                {cards.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Сохранённых карт пока нет</p>
                ) : (
                  <ul className="space-y-2">
                    {cards.map((c) => (
                      <li key={c.id}>
                        <label className="flex cursor-pointer items-center gap-2 rounded-md border p-2 text-sm has-[:checked]:border-primary">
                          <input
                            type="radio"
                            name="saved-card"
                            className="h-4 w-4"
                            checked={selectedCardId === c.id}
                            onChange={() => setSelectedCardId(c.id)}
                          />
                          <span>
                            •••• {c.last4} · {c.holder}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}

            {payError ? <p className="text-sm text-destructive">{payError}</p> : null}
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="button" onClick={handlePay}>
              Оплатить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={cardFormOpen} onOpenChange={setCardFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Новая карта</DialogTitle>
            <DialogDescription>Данные не отправляются — демонстрационная форма</DialogDescription>
          </DialogHeader>
          <form id={formId} onSubmit={handleAddCard} className="grid gap-3">
            <div className="space-y-2">
              <Label htmlFor={`${formId}-num`}>Номер карты</Label>
              <Input
                id={`${formId}-num`}
                inputMode="numeric"
                placeholder="0000 0000 0000 0000"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                autoComplete="off"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${formId}-holder`}>Имя на карте</Label>
              <Input
                id={`${formId}-holder`}
                placeholder="IVAN IVANOV"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                autoComplete="off"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor={`${formId}-exp`}>Срок (ММ/ГГ)</Label>
                <Input
                  id={`${formId}-exp`}
                  placeholder="12/28"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  autoComplete="off"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${formId}-cvc`}>CVC</Label>
                <Input
                  id={`${formId}-cvc`}
                  inputMode="numeric"
                  placeholder="123"
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                  autoComplete="off"
                />
              </div>
            </div>
            {cardError ? <p className="text-sm text-destructive">{cardError}</p> : null}
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCardFormOpen(false)}>
              Отмена
            </Button>
            <Button type="submit" form={formId}>
              Сохранить карту
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
