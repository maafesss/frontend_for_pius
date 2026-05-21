import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAppDispatch, useAppSelector } from '@shared/store'
import { toggleCartItem, type CartItem } from '@app/store/slices/cartSlice'

type ProductStarButtonProps = {
  product: CartItem
  className?: string
}

export function ProductStarButton({
  product,
  className,
}: ProductStarButtonProps) {
  const dispatch = useAppDispatch()
  const inCart = useAppSelector((s) =>
    s.cart.items.some((i) => i.id === product.id)
  )

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(
        'absolute right-2 top-2 z-10 h-9 w-9 rounded-full border border-border/60 bg-background/90 shadow-sm backdrop-blur-sm hover:bg-background',
        className
      )}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(toggleCartItem(product))
      }}
      aria-pressed={inCart}
      aria-label={inCart ? 'Убрать из корзины' : 'Добавить в корзину'}
    >
      <ShoppingCart
        className={cn(
          'h-5 w-5 transition-colors',
          inCart ? 'text-primary' : 'text-muted-foreground'
        )}
      />
    </Button>
  )
}
