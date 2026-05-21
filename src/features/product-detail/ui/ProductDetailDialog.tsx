import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAppDispatch, useAppSelector } from '@shared/store'
import { toggleCartItem } from '@app/store/slices/cartSlice'
import type { CatalogProduct } from '@shared/config/newProducts'

function formatRub(price: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  }).format(price)
}

type ProductDetailDialogProps = {
  product: CatalogProduct | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function toCartPayload(p: CatalogProduct) {
  const productId = /^\d+$/.test(p.id) ? Number(p.id) : undefined
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    image: p.image,
    price: p.price,
    productId,
  }
}

export function ProductDetailDialog({
  product,
  open,
  onOpenChange,
}: ProductDetailDialogProps) {
  const dispatch = useAppDispatch()
  const inCart = useAppSelector((s) =>
    product ? s.cart.items.some((i) => i.id === product.id) : false
  )
  const body = product ? (product.longDescription ?? product.description) : ''

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {product ? (
        <DialogContent className="max-w-md gap-4 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{product.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="overflow-hidden rounded-lg border bg-muted/40">
              <img
                src={product.image}
                alt={product.title}
                className="h-auto w-full max-h-[260px] object-cover"
              />
            </div>
            <p className="text-lg font-semibold text-primary">
              {formatRub(product.price)}
            </p>
            <DialogDescription className="text-left text-sm leading-relaxed">
              {body}
            </DialogDescription>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              className="w-full sm:w-auto"
              variant={inCart ? 'secondary' : 'default'}
              onClick={() => dispatch(toggleCartItem(toCartPayload(product)))}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              {inCart ? 'Убрать из корзины' : 'В корзину'}
            </Button>
          </DialogFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  )
}
