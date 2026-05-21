import { forwardRef, type ReactNode } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useAuth } from '@features/auth'
import { ProductStarButton } from '@features/cart'
import type { CatalogProduct } from '@shared/config/newProducts'

function formatRub(price: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  }).format(price)
}

export type CatalogProductCardProps = {
  product: CatalogProduct
  /** Без колбэка карточка не открывает окно просмотра (режим продавца) */
  onOpenDetail?: (product: CatalogProduct) => void
  className?: string
  id?: string
  highlighted?: boolean
  /** Доп. блок под ценой (например остаток и кнопки в кабинете продавца) */
  footer?: ReactNode
}

export const CatalogProductCard = forwardRef<
  HTMLDivElement,
  CatalogProductCardProps
>(function CatalogProductCard(
  { product, onOpenDetail, className, id, highlighted, footer },
  ref
) {
  const { isAuthenticated, role } = useAuth()
  const showCartButton = !(isAuthenticated && role === 'seller')
  const openDetail = onOpenDetail
  const interactive = openDetail != null

  const productId = /^\d+$/.test(product.id) ? Number(product.id) : undefined
  const cartPayload = {
    id: product.id,
    title: product.title,
    description: product.description,
    image: product.image,
    price: product.price,
    productId,
  }

  return (
    <Card
      ref={ref}
      id={id}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={interactive ? () => openDetail(product) : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openDetail(product)
              }
            }
          : undefined
      }
      className={cn(
        'overflow-hidden h-full flex flex-col ring-offset-background',
        interactive &&
          'cursor-pointer transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        highlighted && 'ring-2 ring-primary border-primary',
        className
      )}
    >
      <div className="relative aspect-[3/4] overflow-hidden flex-shrink-0">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-full object-cover"
        />
        {showCartButton ? <ProductStarButton product={cartPayload} /> : null}
      </div>
      <CardContent className="p-4 text-left flex-1 flex flex-col">
        <h3 className="font-semibold mb-2">{product.title}</h3>
        <p className="text-sm text-muted-foreground mb-2">
          {product.description}
        </p>
        <p className="mt-auto text-lg font-semibold text-primary">
          {formatRub(product.price)}
        </p>
      </CardContent>
      {footer != null ? <div className="px-4 pb-4 pt-0">{footer}</div> : null}
    </Card>
  )
})
