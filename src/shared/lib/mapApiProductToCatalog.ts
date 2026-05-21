import type { CatalogProduct } from '@shared/config/newProducts'

/** Ответ GET /main (ProductDTO с бэкенда) */
export type ApiProductDto = {
  id: number
  name: string
  description?: string | null
  countOfProduct?: number | null
  rating?: number | null
  sellerId?: number | null
  price?: number | null
  imageUrl?: string | null
}

const PLACEHOLDER_IMAGE = '/images/smart-speaker.png'
const apiBase = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:8085'
).replace(/\/$/, '')

export function resolveProductImageUrl(url: string | null | undefined): string {
  const u = (url ?? '').trim()
  if (!u) return PLACEHOLDER_IMAGE
  if (u.startsWith('http://') || u.startsWith('https://')) return u
  if (u.startsWith('/')) return `${apiBase}${u}`
  return PLACEHOLDER_IMAGE
}

export function mapApiProductToCatalog(p: ApiProductDto): CatalogProduct {
  const desc = (p.description ?? '').trim() || 'Описание появится позже'
  const price =
    typeof p.price === 'number' && !Number.isNaN(p.price)
      ? Math.round(p.price)
      : 0
  return {
    id: String(p.id),
    title: p.name,
    description: desc,
    image: resolveProductImageUrl(p.imageUrl),
    price,
    backendName: p.name,
  }
}
