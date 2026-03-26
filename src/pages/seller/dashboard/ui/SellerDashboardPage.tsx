import { useQuery } from '@tanstack/react-query'
import { useState, type ComponentType } from 'react'
import {
  fetchSellerKpi,
  fetchSalesLast7Days,
  fetchCategoryDistribution,
  fetchDashboardRecentOrders,
  fetchPopularProducts,
  dashboardOrderStatusLabel,
  type DashboardOrderStatus,
} from '@shared/api/sellerMockApi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { DollarSign, Package, Plus, Receipt, Eye, Pencil, Trash2 } from 'lucide-react'
import { CatalogProductCard } from '@features/catalog-product'
import {
  SellerProductCreateDialog,
  SellerProductEditDialog,
  type SellerAddedProductRow,
  type SellerProductSavePayload,
} from '@features/seller-product-edit'
import type { CatalogProduct } from '@shared/config/newProducts'

function formatMoney(n: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(n)
}

function statusBadgeVariant(s: DashboardOrderStatus) {
  switch (s) {
    case 'Delivered':
      return 'default' as const
    case 'Shipped':
      return 'secondary' as const
    case 'Pending':
      return 'outline' as const
  }
}

function applySellerOverrides(
  base: CatalogProduct,
  overrides: Record<string, Partial<CatalogProduct>>
): CatalogProduct {
  const o = overrides[base.id]
  return o ? { ...base, ...o } : base
}

export function SellerDashboardPage() {
  const [editProduct, setEditProduct] = useState<CatalogProduct | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [sellerAddedProducts, setSellerAddedProducts] = useState<SellerAddedProductRow[]>([])
  const [sellerProductOverrides, setSellerProductOverrides] = useState<
    Record<string, Partial<CatalogProduct>>
  >({})
  /** Id товаров из мока API, скрытых на панели в этой сессии */
  const [removedCatalogIds, setRemovedCatalogIds] = useState<string[]>([])

  const handleRemoveProduct = (id: string) => {
    if (id.startsWith('seller-new-')) {
      setSellerAddedProducts((prev) => prev.filter((row) => row.id !== id))
    } else {
      setRemovedCatalogIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
      setSellerProductOverrides((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    }
    setEditProduct((cur) => (cur?.id === id ? null : cur))
  }

  const handleSellerProductSave = (id: string, payload: SellerProductSavePayload) => {
    if (id.startsWith('seller-new-')) {
      setSellerAddedProducts((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...payload } : row))
      )
    } else {
      setSellerProductOverrides((prev) => ({
        ...prev,
        [id]: { ...prev[id], ...payload },
      }))
    }
  }

  const handleSellerProductCreate = (row: SellerAddedProductRow) => {
    setSellerAddedProducts((prev) => [...prev, row])
  }

  const kpi = useQuery({ queryKey: ['seller', 'kpi'], queryFn: fetchSellerKpi })
  const sales = useQuery({ queryKey: ['seller', 'sales7'], queryFn: fetchSalesLast7Days })
  const categories = useQuery({
    queryKey: ['seller', 'categories'],
    queryFn: fetchCategoryDistribution,
  })
  const recent = useQuery({
    queryKey: ['seller', 'recentOrders'],
    queryFn: fetchDashboardRecentOrders,
  })
  const popular = useQuery({
    queryKey: ['seller', 'popular'],
    queryFn: fetchPopularProducts,
  })

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">Аналитика магазина</h1>
        <p className="text-muted-foreground">Обзор ключевых показателей</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Выручка (сегодня)"
          icon={DollarSign}
          loading={kpi.isLoading}
          value={kpi.data ? formatMoney(kpi.data.revenueToday) : undefined}
        />
        <KpiCard
          title="Количество заказов"
          icon={Package}
          loading={kpi.isLoading}
          value={kpi.data ? String(kpi.data.ordersCount) : undefined}
        />
        <KpiCard
          title="Средний чек"
          icon={Receipt}
          loading={kpi.isLoading}
          value={kpi.data ? formatMoney(kpi.data.avgCheck) : undefined}
        />
        <KpiCard
          title="Просмотры товаров"
          icon={Eye}
          loading={kpi.isLoading}
          value={kpi.data ? kpi.data.productViews.toLocaleString('ru-RU') : undefined}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Динамика продаж за последние 7 дней</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {sales.isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : sales.data ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sales.data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip
                    formatter={(value) => [
                      formatMoney(typeof value === 'number' ? value : Number(value)),
                      'Продажи',
                    ]}
                    labelFormatter={(l) => `День: ${l}`}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Распределение по категориям (топ-3)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {categories.isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : categories.data ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categories.data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(props) => {
                      const name = props.name ?? ''
                      const pct = props.percent ?? 0
                      return `${name} ${(pct * 100).toFixed(0)}%`
                    }}
                  >
                    {categories.data.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Последние заказы</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {recent.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : recent.data ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Покупатель</TableHead>
                  <TableHead>Сумма</TableHead>
                  <TableHead>Статус</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recent.data.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.buyerName}</TableCell>
                    <TableCell>{formatMoney(row.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={statusBadgeVariant(row.status)}>
                        {dashboardOrderStatusLabel(row.status)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : null}
        </CardContent>
      </Card>

      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">Продаваемые товары</h2>
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Добавить товар
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popular.isLoading
            ? [1, 2, 3, 4].map((i) => <Skeleton key={i} className="min-h-[420px] rounded-lg" />)
            : null}
          {!popular.isLoading &&
            popular.data
              ?.filter((row) => !removedCatalogIds.includes(row.id))
              .map((row) => {
                const { stock, ...product } = row
                const merged = applySellerOverrides(product, sellerProductOverrides)
                return (
                  <CatalogProductCard
                    key={product.id}
                    product={merged}
                    footer={
                      <div className="space-y-3 border-t border-border pt-3">
                        <p className="text-sm text-muted-foreground">Остаток: {stock} шт.</p>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="min-w-0 flex-1"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditProduct(merged)
                            }}
                          >
                            <Pencil className="mr-1.5 h-3.5 w-3.5 shrink-0 sm:mr-2 sm:h-4 sm:w-4" />
                            <span className="truncate">Редактировать</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="min-w-0 flex-1 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleRemoveProduct(product.id)
                            }}
                          >
                            <Trash2 className="mr-1.5 h-3.5 w-3.5 shrink-0 sm:mr-2 sm:h-4 sm:w-4" />
                            <span className="truncate">Удалить</span>
                          </Button>
                        </div>
                      </div>
                    }
                  />
                )
              })}
          {!popular.isLoading &&
            sellerAddedProducts.map((addedRow) => {
              const { stock, ...product } = addedRow
              return (
                <CatalogProductCard
                  key={product.id}
                  product={product}
                  footer={
                    <div className="space-y-3 border-t border-border pt-3">
                      <p className="text-sm text-muted-foreground">Остаток: {stock} шт.</p>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="min-w-0 flex-1"
                          onClick={(e) => {
                            e.stopPropagation()
                            setEditProduct(product)
                          }}
                        >
                          <Pencil className="mr-1.5 h-3.5 w-3.5 shrink-0 sm:mr-2 sm:h-4 sm:w-4" />
                          <span className="truncate">Редактировать</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="min-w-0 flex-1 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveProduct(product.id)
                          }}
                        >
                          <Trash2 className="mr-1.5 h-3.5 w-3.5 shrink-0 sm:mr-2 sm:h-4 sm:w-4" />
                          <span className="truncate">Удалить</span>
                        </Button>
                      </div>
                    </div>
                  }
                />
              )
            })}
        </div>
      </div>
      <SellerProductCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={handleSellerProductCreate}
      />
      <SellerProductEditDialog
        product={editProduct}
        open={editProduct !== null}
        onOpenChange={(open) => {
          if (!open) setEditProduct(null)
        }}
        onSave={handleSellerProductSave}
      />
    </div>
  )
}

function KpiCard({
  title,
  icon: Icon,
  value,
  loading,
}: {
  title: string
  icon: ComponentType<{ className?: string }>
  value?: string
  loading: boolean
}) {
  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-6">
        <div className="rounded-lg bg-primary/10 p-3 text-primary">
          <Icon className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          {loading ? (
            <Skeleton className="mt-2 h-8 w-24" />
          ) : (
            <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
