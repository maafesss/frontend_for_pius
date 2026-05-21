import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@features/auth'
import { useGetMainProductsQuery } from '@shared/api/marketplaceApi'
import { cn } from '@/lib/utils'
import { CatalogProductCard } from '@features/catalog-product'
import { ProductDetailDialog } from '@features/product-detail'
import { ROUTES } from '@shared/config/routes'
import type { HomeCarouselSlide } from '@shared/config/homeCarousel'
import { getCatalogCarouselSlides } from '@shared/config/homeCarouselFromCatalog'
import type { CatalogProduct } from '@shared/config/newProducts'
import { mapApiProductToCatalog } from '@shared/lib/mapApiProductToCatalog'
import { Button } from '@/components/ui/button'

const GRID_LIMIT = 6

export function HomePage() {
  const navigate = useNavigate()
  const { isAuthenticated, role } = useAuth()
  const isSeller = isAuthenticated && role === 'seller'

  const {
    data: apiProducts,
    isLoading,
    isError,
    refetch,
  } = useGetMainProductsQuery()

  const catalog = useMemo(
    () => (apiProducts ?? []).map(mapApiProductToCatalog),
    [apiProducts]
  )

  const slides = useMemo<HomeCarouselSlide[]>(
    () => (catalog.length > 0 ? getCatalogCarouselSlides(catalog) : []),
    [catalog]
  )

  const gridProducts = useMemo(() => catalog.slice(0, GRID_LIMIT), [catalog])

  const [carouselIndex, setCarouselIndex] = useState(0)
  const [detailProduct, setDetailProduct] = useState<CatalogProduct | null>(
    null
  )

  useEffect(() => {
    if (slides.length === 0) return
    const timer = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  const handleCarouselSlideClick = useCallback(
    (slide: HomeCarouselSlide) => {
      if (slide.kind !== 'new') return
      navigate(`${ROUTES.NEW}#${slide.productId}`)
    },
    [navigate]
  )

  const hasProducts = gridProducts.length > 0

  return (
    <div>
      <div className="hero-spotlight">
        <h1 className="hero-spotlight__title">Добро пожаловать в ВАМ</h1>
        <p className="hero-spotlight__text">Самое интересное внутри</p>
      </div>

      {isLoading ? (
        <p className="mt-4 text-sm text-muted-foreground">Загрузка каталога…</p>
      ) : null}

      {isError ? (
        <div className="mt-4 flex flex-col gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p>Не удалось загрузить каталог. Повторите попытку позже.</p>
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
            Зайдите как продавец и добавьте позиции — они появятся здесь и в
            разделе «Новинки».
          </p>
        </div>
      ) : null}

      {hasProducts && slides.length > 0 ? (
        <section className="carousel-section">
          <h2 className="carousel-title">Каталог</h2>
          <div className="carousel">
            {slides.map((slide, i) => (
              <div
                key={slide.key}
                role="button"
                tabIndex={0}
                onClick={() => handleCarouselSlideClick(slide)}
                onKeyDown={(e) =>
                  (e.key === 'Enter' || e.key === ' ') &&
                  handleCarouselSlideClick(slide)
                }
                className={cn(
                  'carousel__slide carousel__slide--clickable',
                  i === carouselIndex && 'carousel__slide--active'
                )}
              >
                <img src={slide.src} alt={slide.alt} />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {hasProducts ? (
        <section className="cards-section mt-8">
          <h2 className="mb-4 text-lg font-semibold">Товары</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-6 max-w-[1280px] mx-auto w-full">
            {gridProducts.map((card) => (
              <CatalogProductCard
                key={card.id}
                product={card}
                onOpenDetail={isSeller ? undefined : setDetailProduct}
              />
            ))}
          </div>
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
