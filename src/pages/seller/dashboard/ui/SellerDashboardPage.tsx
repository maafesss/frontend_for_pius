import { useMemo, useState, type ComponentType } from 'react'
import {
  useAddProductMutation,
  useGetSellerMyProductsQuery,
  useGetSellerStatsQuery,
  useUpdateSellerProductMutation,
} from '@shared/api/marketplaceApi'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  DollarSign,
  Package,
  Plus,
  Receipt,
  Pencil,
  Trash2,
} from 'lucide-react'
import { CatalogProductCard } from '@features/catalog-product'
import {
  SellerProductCreateDialog,
  SellerProductEditDialog,
  type SellerAddedProductRow,
  type SellerProductSavePayload,
} from '@features/seller-product-edit'
import type { CatalogProduct } from '@shared/config/newProducts'
import { mapApiProductToCatalog } from '@shared/lib/mapApiProductToCatalog'

function formatMoney(n: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(n)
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
  const [sellerProductOverrides, setSellerProductOverrides] = useState<
    Record<string, Partial<CatalogProduct>>
  >({})
  const [removedCatalogIds, setRemovedCatalogIds] = useState<string[]>([])

  const { data: myApiProducts, isLoading: myProductsLoading } =
    useGetSellerMyProductsQuery()
  const {
    data: sellerStats,
    isLoading: statsLoading,
    isError: statsError,
  } = useGetSellerStatsQuery()
  const [addProduct, { isLoading: isAddingProduct }] = useAddProductMutation()
  const [updateSellerProduct] = useUpdateSellerProductMutation()

  const stats = useMemo(() => {
    const list = myApiProducts ?? []
    const n = list.length
    if (n === 0) {
      return {
        productCount: 0,
        totalUnits: 0,
        avgPrice: 0,
      }
    }
    let totalUnits = 0
    let priceSum = 0
    for (const p of list) {
      const c = p.countOfProduct ?? 0
      totalUnits += c
      priceSum += p.price ?? 0
    }
    return {
      productCount: n,
      totalUnits,
      avgPrice: Math.round(priceSum / n),
    }
  }, [myApiProducts])

  const revenueLine = useMemo(() => {
    if (statsError)
      return { main: '—', hint: 'Не удалось загрузить статистику' }
    if (!sellerStats) return { main: '—', hint: '' as string | undefined }
    const n = sellerStats.ordersCountToday
    if (n === 0) {
      return { main: formatMoney(0), hint: 'Заказов сегодня нет' }
    }
    return {
      main: formatMoney(sellerStats.revenueToday),
      hint: `${n} заказ(ов) · средний чек ${formatMoney(sellerStats.avgCheckToday)}`,
    }
  }, [sellerStats, statsError])

  const handleRemoveProduct = (id: string) => {
    setRemovedCatalogIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    setSellerProductOverrides((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
    setEditProduct((cur) => (cur?.id === id ? null : cur))
  }

  const handleSellerProductCreate = async (row: SellerAddedProductRow) => {
    await addProduct({
      name: row.title.trim(),
      description: row.description.trim(),
      countOfProduct: row.stock,
      rating: 4.5,
      price: row.price,
      imageUrl: row.image.trim() || null,
    }).unwrap()
  }

  const myCatalogRows = useMemo(() => {
    const rows = (myApiProducts ?? []).map((p) => {
      const c = mapApiProductToCatalog(p)
      const stock = p.countOfProduct ?? 0
      return { ...c, stock } satisfies SellerAddedProductRow
    })
    return rows
  }, [myApiProducts])

  const handleSellerProductSave = async (
    id: string,
    payload: SellerProductSavePayload
  ) => {
    const productId = Number(id)
    if (!Number.isFinite(productId)) {
      throw new Error('Некорректный id товара')
    }
    const apiRow = (myApiProducts ?? []).find((p) => String(p.id) === id)
    await updateSellerProduct({
      id: productId,
      description: payload.description,
      price: payload.price,
      countOfProduct: apiRow?.countOfProduct ?? undefined,
      imageUrl: payload.image,
    }).unwrap()
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">Панель продавца</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Товаров в каталоге"
          icon={Package}
          loading={myProductsLoading}
          value={String(stats.productCount)}
        />
        <KpiCard
          title="Единиц на складе"
          icon={Receipt}
          loading={myProductsLoading}
          value={stats.totalUnits.toLocaleString('ru-RU')}
        />
        <KpiCard
          title="Средняя цена"
          icon={DollarSign}
          loading={myProductsLoading}
          value={stats.productCount > 0 ? formatMoney(stats.avgPrice) : '—'}
        />
        <KpiCard
          title="Выручка / заказы (сегодня)"
          icon={Package}
          loading={statsLoading}
          value={revenueLine.main}
          hint={revenueLine.hint}
        />
      </div>

      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">Продаваемые товары</h2>
          <Button
            type="button"
            size="sm"
            onClick={() => setCreateOpen(true)}
            disabled={isAddingProduct}
          >
            <Plus className="mr-2 h-4 w-4" />
            {isAddingProduct ? 'Сохранение…' : 'Добавить товар'}
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {myProductsLoading
            ? [1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="min-h-[420px] rounded-lg" />
              ))
            : null}
          {!myProductsLoading &&
            myCatalogRows
              .filter((row) => !removedCatalogIds.includes(row.id))
              .map((row) => {
                const { stock, ...product } = row
                const merged = applySellerOverrides(
                  product,
                  sellerProductOverrides
                )
                return (
                  <CatalogProductCard
                    key={product.id}
                    product={merged}
                    footer={
                      <div className="space-y-3 border-t border-border pt-3">
                        <p className="text-sm text-muted-foreground">
                          Остаток: {stock} шт.
                        </p>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 shrink-0"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditProduct(merged)
                            }}
                            aria-label="Изменить"
                          >
                            <Pencil className="h-4 w-4" />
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
                            <span className="truncate">Скрыть</span>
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
  hint,
}: {
  title: string
  icon: ComponentType<{ className?: string }>
  value?: string
  loading: boolean
  hint?: string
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
            <>
              <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
              {hint ? (
                <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
              ) : null}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
