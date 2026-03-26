import { HOME_FEATURED_PRODUCTS } from './homeFeaturedProducts'
import { NEW_PRODUCTS } from './newProducts'

export type HomeCarouselSlide =
  | {
      kind: 'home'
      key: string
      src: string
      alt: string
      homeCardIndex: number
    }
  | {
      kind: 'new'
      key: string
      src: string
      alt: string
      productId: string
    }

const HOME_FEATURED: HomeCarouselSlide[] = HOME_FEATURED_PRODUCTS.map((p, i) => ({
  kind: 'home' as const,
  key: p.id,
  src: p.image,
  alt: p.title,
  homeCardIndex: i,
}))

/** Слайды карусели на главной: хиты + картинки из новинок */
export function getHomeCarouselSlides(): HomeCarouselSlide[] {
  const fromNew: HomeCarouselSlide[] = NEW_PRODUCTS.map((p) => ({
    kind: 'new',
    key: `carousel-new-${p.id}`,
    src: p.image,
    alt: p.title,
    productId: p.id,
  }))
  return [...HOME_FEATURED, ...fromNew]
}
