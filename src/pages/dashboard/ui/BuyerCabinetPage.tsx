import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { SectionErrorBoundary } from '@shared/ui/SectionErrorBoundary'
import {
  MOCK_PROFILE,
  ORDER_STATUS_LABELS,
  type BuyerProfile,
  type DeliveryAddress,
  type Order,
  type OrderStatus,
} from '@shared/config/mockData'
import { useAppDispatch, useAppSelector } from '@shared/store'
import { addBuyerOrder } from '@app/store/slices/buyerOrdersSlice'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Repeat, MessageCircle } from 'lucide-react'

const DELAY_MS = 800

function formatPrice(price: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  }).format(price)
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

// --- Profile Section ---
function ProfileSection({
  isLoading,
  profile,
  onAddAddress,
}: {
  isLoading: boolean
  profile: BuyerProfile | null
  onAddAddress: () => void
}) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <Skeleton className="h-24 w-24 shrink-0 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-4 w-44" />
              <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!profile) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Профиль</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <Avatar className="h-24 w-24">
            <AvatarImage src={profile.avatarUrl} alt={profile.fullName} />
            <AvatarFallback className="text-2xl">
              {getInitials(profile.fullName)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="text-lg font-medium">{profile.fullName}</p>
            <p className="text-muted-foreground">{profile.email}</p>
            <p className="text-muted-foreground">{profile.phone}</p>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="font-medium">Адреса доставки</h4>
            <Button variant="outline" size="sm" onClick={onAddAddress}>
              <Plus className="mr-2 h-4 w-4" />
              Добавить новый адрес
            </Button>
          </div>
          <ul className="space-y-2">
            {profile.addresses.map((addr) => (
              <li
                key={addr.id}
                className="rounded-lg border bg-muted/30 p-3 text-sm"
              >
                <p>
                  {addr.city}, {addr.street}, {addr.building}
                  {addr.apartment ? `, ${addr.apartment}` : ''}
                </p>
                <p className="text-muted-foreground">{addr.postalCode}</p>
                {addr.isDefault && (
                  <span className="mt-1 inline-block rounded bg-primary/10 px-2 py-0.5 text-xs text-primary">
                    По умолчанию
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

// --- Orders Section ---
function OrdersSection({
  isLoading,
  orders,
  onOrderClick,
  onRepeatOrder,
  onContactSeller,
}: {
  isLoading: boolean
  orders: Order[]
  onOrderClick: (order: Order) => void
  onRepeatOrder: (order: Order) => void
  onContactSeller: (order: Order) => void
}) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Мои заказы</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Номер заказа</TableHead>
              <TableHead>Дата</TableHead>
              <TableHead>Сумма</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead className="text-right">Действие</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow
                key={order.id}
                className="cursor-pointer"
                onClick={() => onOrderClick(order)}
              >
                <TableCell className="font-medium">{order.number}</TableCell>
                <TableCell>{formatDate(order.date)}</TableCell>
                <TableCell>{formatPrice(order.amount)}</TableCell>
                <TableCell>
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                      order.status === 'delivered'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : order.status === 'in_transit'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {ORDER_STATUS_LABELS[order.status as OrderStatus]}
                  </span>
                </TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRepeatOrder(order)}
                    >
                      <Repeat className="mr-1 h-4 w-4" />
                      Повторить
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onContactSeller(order)}
                    >
                      <MessageCircle className="mr-1 h-4 w-4" />
                      Продавцу
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

// --- Order Details Modal ---
function OrderDetailsModal({
  order,
  open,
  onClose,
}: {
  order: Order | null
  open: boolean
  onClose: () => void
}) {
  if (!order) return null

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Заказ {order.number}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Дата: {formatDate(order.date)} | Продавец: {order.sellerName}
          </p>
          <p className="font-medium">
            Статус: {ORDER_STATUS_LABELS[order.status as OrderStatus]}
          </p>
          <div>
            <h4 className="mb-2 font-medium">Товары:</h4>
            <ul className="space-y-2">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between rounded border px-3 py-2 text-sm"
                >
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-right text-lg font-semibold">
            Итого: {formatPrice(order.amount)}
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Закрыть
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// --- Main Page ---
export function BuyerCabinetPage() {
  const dispatch = useAppDispatch()
  const orders = useAppSelector((s) => s.buyerOrders.orders)
  const [profile, setProfile] = useState<BuyerProfile | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [orderModalOpen, setOrderModalOpen] = useState(false)
  const [addressDialogOpen, setAddressDialogOpen] = useState(false)
  const [addrCity, setAddrCity] = useState('')
  const [addrStreet, setAddrStreet] = useState('')
  const [addrBuilding, setAddrBuilding] = useState('')
  const [addrApartment, setAddrApartment] = useState('')
  const [addrPostal, setAddrPostal] = useState('')
  const [addrDefault, setAddrDefault] = useState(false)
  const [addrFormError, setAddrFormError] = useState('')

  const loadProfile = useCallback(async () => {
    setProfileLoading(true)
    await new Promise((r) => setTimeout(r, DELAY_MS))
    setProfile(MOCK_PROFILE)
    setProfileLoading(false)
  }, [])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const openAddressDialog = () => {
    setAddrCity('')
    setAddrStreet('')
    setAddrBuilding('')
    setAddrApartment('')
    setAddrPostal('')
    setAddrDefault(false)
    setAddrFormError('')
    setAddressDialogOpen(true)
  }

  const handleSaveAddress = () => {
    if (!addrCity.trim() || !addrStreet.trim() || !addrBuilding.trim() || !addrPostal.trim()) {
      setAddrFormError('Заполните город, улицу, дом и индекс')
      return
    }
    const newAddr: DeliveryAddress = {
      id: `a-${Date.now()}`,
      city: addrCity.trim(),
      street: addrStreet.trim(),
      building: addrBuilding.trim(),
      apartment: addrApartment.trim() || undefined,
      postalCode: addrPostal.trim(),
      isDefault: addrDefault,
    }
    setProfile((p) => {
      if (!p) return p
      let addresses = p.addresses.map((a) =>
        addrDefault ? { ...a, isDefault: false } : a
      )
      addresses = [...addresses, newAddr]
      return { ...p, addresses }
    })
    setAddressDialogOpen(false)
  }

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order)
    setOrderModalOpen(true)
  }

  const handleRepeatOrder = (order: Order) => {
    const ts = Date.now()
    const clone: Order = {
      ...order,
      id: `o-repeat-${ts}`,
      number: `${order.number}-П${ts.toString().slice(-4)}`,
      date: new Date().toISOString().slice(0, 10),
      status: 'placed',
      items: order.items.map((it, i) => ({
        ...it,
        id: `${it.id}-r${ts}-${i}`,
      })),
    }
    dispatch(addBuyerOrder(clone))
  }

  const handleContactSeller = (order: Order) => {
    alert(`Написать продавцу: ${order.sellerName} (мок)`)
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-3 py-6 sm:space-y-10 sm:px-4 sm:py-8">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">Личный кабинет</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Профиль и история заказов
        </p>
      </div>

      <section id="profile" className="scroll-mt-8">
        <h2 className="mb-4 text-xl font-semibold">Профиль</h2>
        <SectionErrorBoundary sectionName="Профиль">
          <ProfileSection
            isLoading={profileLoading}
            profile={profile}
            onAddAddress={openAddressDialog}
          />
        </SectionErrorBoundary>
      </section>

      <section id="orders" className="scroll-mt-8">
        <h2 className="mb-4 text-xl font-semibold">Мои заказы</h2>
        <SectionErrorBoundary sectionName="Мои заказы">
          <OrdersSection
            isLoading={false}
            orders={orders}
            onOrderClick={handleOrderClick}
            onRepeatOrder={handleRepeatOrder}
            onContactSeller={handleContactSeller}
          />
        </SectionErrorBoundary>
      </section>

      <OrderDetailsModal
        order={selectedOrder}
        open={orderModalOpen}
        onClose={() => {
          setOrderModalOpen(false)
          setSelectedOrder(null)
        }}
      />

      <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Новый адрес доставки</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="space-y-2">
              <Label htmlFor="addr-city">Город</Label>
              <Input
                id="addr-city"
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                placeholder="Москва"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="addr-street">Улица</Label>
              <Input
                id="addr-street"
                value={addrStreet}
                onChange={(e) => setAddrStreet(e.target.value)}
                placeholder="ул. Примерная"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="addr-building">Дом</Label>
                <Input
                  id="addr-building"
                  value={addrBuilding}
                  onChange={(e) => setAddrBuilding(e.target.value)}
                  placeholder="д. 1"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addr-apt">Квартира / офис</Label>
                <Input
                  id="addr-apt"
                  value={addrApartment}
                  onChange={(e) => setAddrApartment(e.target.value)}
                  placeholder="кв. 10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="addr-postal">Индекс</Label>
              <Input
                id="addr-postal"
                value={addrPostal}
                onChange={(e) => setAddrPostal(e.target.value)}
                placeholder="123456"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={addrDefault}
                onChange={(e) => setAddrDefault(e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              Сделать адресом по умолчанию
            </label>
            {addrFormError && <p className="text-sm text-destructive">{addrFormError}</p>}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setAddressDialogOpen(false)}>
              Отмена
            </Button>
            <Button type="button" onClick={handleSaveAddress}>
              Сохранить адрес
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
