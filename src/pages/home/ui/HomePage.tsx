import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@features/auth'
import { cn } from '@/lib/utils'
import { CatalogProductCard } from '@features/catalog-product'
import { ProductDetailDialog } from '@features/product-detail'
import { ROUTES } from '@shared/config/routes'
import { getHomeCarouselSlides, type HomeCarouselSlide } from '@shared/config/homeCarousel'
import { HOME_FEATURED_PRODUCTS } from '@shared/config/homeFeaturedProducts'
import type { CatalogProduct } from '@shared/config/newProducts'

export function HomePage() {
  const navigate = useNavigate()
  const { isAuthenticated, role } = useAuth()
  const isSeller = isAuthenticated && role === 'seller'
  const slides = useMemo(() => getHomeCarouselSlides(), [])
  const [carouselIndex, setCarouselIndex] = useState(0)
  const [highlightedCard, setHighlightedCard] = useState<number | null>(null)
  const [detailProduct, setDetailProduct] = useState<CatalogProduct | null>(null)
  const cardRefs = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const timer = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  useEffect(() => {
    if (highlightedCard === null) return
    const t = setTimeout(() => setHighlightedCard(null), 2000)
    return () => clearTimeout(t)
  }, [highlightedCard])

  const handleCarouselSlideClick = useCallback(
    (slide: HomeCarouselSlide) => {
      if (slide.kind === 'home') {
        setHighlightedCard(slide.homeCardIndex)
        cardRefs.current[slide.homeCardIndex]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
        return
      }
      navigate(`${ROUTES.NEW}#${slide.productId}`)
    },
    [navigate]
  )

  return (
    <div>
      <div className="hero-spotlight">
        <h1 className="hero-spotlight__title">Добро пожаловать в ВАМ</h1>
        <p className="hero-spotlight__text">Самое интересное внутри</p>
      </div>
      <section className="carousel-section">
        <h2 className="carousel-title">Часто покупаемые и новинки</h2>
        <div className="carousel">
          {slides.map((slide, i) => (
            <div
              key={slide.key}
              role="button"
              tabIndex={0}
              onClick={() => handleCarouselSlideClick(slide)}
              onKeyDown={(e) =>
                (e.key === 'Enter' || e.key === ' ') && handleCarouselSlideClick(slide)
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
      <section className="cards-section mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 max-w-[1280px] mx-auto w-full">
          {HOME_FEATURED_PRODUCTS.map((card, index) => (
            <CatalogProductCard
              key={card.id}
              ref={(el) => {
                cardRefs.current[index] = el
              }}
              product={card}
              onOpenDetail={isSeller ? undefined : setDetailProduct}
              highlighted={highlightedCard === index}
            />
          ))}
        </div>
      </section>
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
