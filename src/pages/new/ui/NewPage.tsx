import { useEffect, useMemo, useState } from 'react'

import { useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '@features/auth'

import { CatalogProductCard } from '@features/catalog-product'

import { ProductDetailDialog } from '@features/product-detail'

import { useGetMainProductsQuery } from '@shared/api/marketplaceApi'

import { ROUTES } from '@shared/config/routes'

import type { CatalogProduct } from '@shared/config/newProducts'

import { mapApiProductToCatalog } from '@shared/lib/mapApiProductToCatalog'

import { Button } from '@/components/ui/button'

export function NewPage() {
  const location = useLocation()

  const navigate = useNavigate()

  const { isAuthenticated, role } = useAuth()

  const isSeller = isAuthenticated && role === 'seller'

  const [detailProduct, setDetailProduct] = useState<CatalogProduct | null>(
    null
  )

  const {
    data: apiProducts,
    isLoading,
    isError,
    refetch,
  } = useGetMainProductsQuery()

  const catalogProducts = useMemo(
    () => (apiProducts ?? []).map(mapApiProductToCatalog),
    [apiProducts]
  )

  useEffect(() => {
    if (!isAuthenticated || role !== 'seller') return

    if (location.pathname !== ROUTES.NEW) return

    const tail = `${location.search}${location.hash}`

    navigate(`${ROUTES.SELLER_NEW}${tail}`, { replace: true })
  }, [
    isAuthenticated,
    role,
    location.pathname,
    location.search,
    location.hash,
    navigate,
  ])

  useEffect(() => {
    const hash = location.hash.replace(/^#/, '')

    if (!hash) return

    const t = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({
        behavior: 'smooth',

        block: 'center',
      })
    }, 100)

    return () => window.clearTimeout(t)
  }, [location.hash, location.pathname])

  const renderGrid = (cards: CatalogProduct[]) => (
    <div className="grid w-full max-w-[1280px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-6">
      {cards.map((card) => (
        <CatalogProductCard
          key={card.id}
          id={card.id}
          product={card}
          onOpenDetail={isSeller ? undefined : setDetailProduct}
          className="scroll-mt-24"
        />
      ))}
    </div>
  )

  const hasProducts = catalogProducts.length > 0

  return (
    <div className="w-full min-w-0">
      <div className="hero-spotlight">
        <h1 className="hero-spotlight__title">Новинки</h1>

        <p className="hero-spotlight__text new-page__tagline">
          То, что все ищут — только у нас. Первыми пробуйте тренды сезона
        </p>
      </div>

      {isLoading ? (
        <p className="mt-6 text-sm text-muted-foreground">Загрузка каталога…</p>
      ) : null}

      {isError ? (
        <div className="mt-6 flex flex-col gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p>Не удалось загрузить каталог.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => refetch()}
          >
            Повторить
          </Button>
        </div>
      ) : null}

      {!isError && !isLoading && !hasProducts ? (
        <div className="mt-6 rounded-md border border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
          <p className="font-medium text-foreground">
            В каталоге пока нет товаров
          </p>
          <p className="mt-2">
            После того как продавцы добавят позиции, они отобразятся здесь и на
            главной.
          </p>
        </div>
      ) : null}

      {hasProducts ? (
        <section className="cards-section mt-6 sm:mt-8">
          <h2 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">
            Каталог
          </h2>
          {renderGrid(catalogProducts)}
        </section>
      ) : null}

      {!isSeller ? (
        <ProductDetailDialog
          product={detailProduct}
          open={detailProduct !== null}
          onOpenChange={(open) => {
            if (!open) setDetailProduct(null)
          }}
        />
      ) : null}
    </div>
  )
}
