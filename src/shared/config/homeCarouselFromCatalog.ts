import type { HomeCarouselSlide } from './homeCarousel'
import type { CatalogProduct } from './newProducts'

/** Слайды карусели только из каталога API (главная без моковых картинок) */
export function getCatalogCarouselSlides(
  products: CatalogProduct[]
): HomeCarouselSlide[] {
  return products.map((p) => ({
    kind: 'new' as const,
    key: `catalog-${p.id}`,
    src: p.image,
    alt: p.title,
    productId: p.id,
  }))
}
