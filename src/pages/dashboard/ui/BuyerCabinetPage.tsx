import { useState, useMemo } from 'react'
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
  ORDER_STATUS_LABELS,
  type BuyerProfile,
  type Order,
  type OrderStatus,
} from '@shared/config/mockData'
import {
  useCreateMeAddressMutation,
  useGetBuyerOrdersQuery,
  useGetMeAddressesQuery,
  useGetMeProfileQuery,
} from '@shared/api/marketplaceApi'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus } from 'lucide-react'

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
            <p className="text-muted-foreground">
              {profile.email || (
                <span className="text-sm text-muted-foreground">
                  Почта не указана
                </span>
              )}
            </p>
            <p className="text-muted-foreground">
              {profile.phone || (
                <span className="text-sm text-muted-foreground">
                  Телефон не указан
                </span>
              )}
            </p>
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
}: {
  isLoading: boolean
  orders: Order[]
  onOrderClick: (order: Order) => void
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
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="py-10 text-center text-muted-foreground"
                >
                  История заказов пуста. Оформите покупку в корзине — заказы
                  появятся здесь.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow
                  key={order.id}
                  className="cursor-pointer"
                  onClick={() => onOrderClick(order)}
                >
                  <TableCell className="font-medium">{order.number}</TableCell>
                  <TableCell>{formatDate(order.date)}</TableCell>
                  <TableCell>{formatPrice(order.amount)}</TableCell>
                </TableRow>
              ))
            )}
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
function mapApiOrdersToUi(
  apiOrders: {
    id: string
    number: string
    date: string
    amount: number
    status: string
    sellerName: string
    items: {
      id: string
      productName: string
      quantity: number
      price: number
    }[]
  }[]
): Order[] {
  return apiOrders.map((o) => ({
    id: o.id,
    number: o.number,
    date: o.date,
    amount: Math.round(o.amount),
    status: (o.status === 'delivered' || o.status === 'in_transit'
      ? o.status
      : 'placed') as OrderStatus,
    sellerName: o.sellerName,
    items: o.items.map((it) => ({
      id: it.id,
      productName: it.productName,
      quantity: it.quantity,
      price: Math.round(it.price),
    })),
  }))
}

export function BuyerCabinetPage() {
  const {
    data: apiOrders = [],
    isLoading: ordersLoading,
    isError: ordersError,
  } = useGetBuyerOrdersQuery()
  const orders = useMemo(() => mapApiOrdersToUi(apiOrders), [apiOrders])
  const {
    data: meProfile,
    isLoading: profileLoading,
    isError: profileError,
  } = useGetMeProfileQuery()
  const { data: apiAddresses = [], isLoading: addressesLoading } =
    useGetMeAddressesQuery()
  const [createAddress, { isLoading: creatingAddress }] =
    useCreateMeAddressMutation()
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

  const profile: BuyerProfile | null = useMemo(() => {
    if (!meProfile) return null
    const displayName = meProfile.fullName?.trim() || meProfile.username
    return {
      id: meProfile.username,
      fullName: displayName,
      email: meProfile.email?.trim() ?? '',
      phone: meProfile.phone?.trim() ?? '',
      addresses: apiAddresses.map((a) => ({
        id: String(a.id),
        city: a.city,
        street: a.street,
        building: a.building,
        apartment: a.apartment ?? undefined,
        postalCode: a.postalCode,
        isDefault: a.isDefault,
      })),
    }
  }, [meProfile, apiAddresses])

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

  const handleSaveAddress = async () => {
    if (
      !addrCity.trim() ||
      !addrStreet.trim() ||
      !addrBuilding.trim() ||
      !addrPostal.trim()
    ) {
      setAddrFormError('Заполните город, улицу, дом и индекс')
      return
    }
    setAddrFormError('')
    try {
      await createAddress({
        city: addrCity.trim(),
        street: addrStreet.trim(),
        building: addrBuilding.trim(),
        apartment: addrApartment.trim() || null,
        postalCode: addrPostal.trim(),
        isDefault: addrDefault,
      }).unwrap()
      setAddressDialogOpen(false)
    } catch {
      setAddrFormError('Не удалось сохранить адрес')
    }
  }

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order)
    setOrderModalOpen(true)
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-3 py-6 sm:space-y-10 sm:px-4 sm:py-8">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">Личный кабинет</h1>
      </div>

      <section id="profile" className="scroll-mt-8">
        <h2 className="mb-4 text-xl font-semibold">Профиль</h2>
        <SectionErrorBoundary sectionName="Профиль">
          {profileError ? (
            <p className="text-sm text-destructive">
              Не удалось загрузить профиль. Войдите снова или проверьте
              доступность API.
            </p>
          ) : (
            <ProfileSection
              isLoading={profileLoading || addressesLoading}
              profile={profile}
              onAddAddress={openAddressDialog}
            />
          )}
        </SectionErrorBoundary>
      </section>

      <section id="orders" className="scroll-mt-8">
        <h2 className="mb-4 text-xl font-semibold">Мои заказы</h2>
        <SectionErrorBoundary sectionName="Мои заказы">
          {ordersError ? (
            <p className="text-sm text-destructive">
              Не удалось загрузить заказы. Войдите снова или обновите страницу.
            </p>
          ) : null}
          <OrdersSection
            isLoading={ordersLoading}
            orders={orders}
            onOrderClick={handleOrderClick}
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
            {addrFormError && (
              <p className="text-sm text-destructive">{addrFormError}</p>
            )}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddressDialogOpen(false)}
            >
              Отмена
            </Button>
            <Button
              type="button"
              onClick={() => void handleSaveAddress()}
              disabled={creatingAddress}
            >
              {creatingAddress ? 'Сохранение…' : 'Сохранить адрес'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
