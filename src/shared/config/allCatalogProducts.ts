import { HOME_FEATURED_PRODUCTS } from './homeFeaturedProducts'
import type { CatalogProduct } from './newProducts'
import { NEW_PRODUCTS } from './newProducts'

/** Все товары витрины (главная + новинки), без дубликатов по id */
export const ALL_CATALOG_PRODUCTS: CatalogProduct[] = [
  ...HOME_FEATURED_PRODUCTS,
  ...NEW_PRODUCTS,
]

const byId = new Map<string, CatalogProduct>(
  ALL_CATALOG_PRODUCTS.map((p) => [p.id, p])
)

export function getCatalogProductById(id: string): CatalogProduct | undefined {
  return byId.get(id)
}
