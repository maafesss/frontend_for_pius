import { useEffect, useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { CatalogProduct } from '@shared/config/newProducts'

const textareaClass =
  'flex min-h-[88px] w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-[all] duration-200 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50'

export type SellerProductSavePayload = Pick<CatalogProduct, 'image' | 'description' | 'price'> & {
  longDescription?: string
}

type SellerProductEditDialogProps = {
  product: CatalogProduct | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (id: string, payload: SellerProductSavePayload) => void
}

export function SellerProductEditDialog({
  product,
  open,
  onOpenChange,
  onSave,
}: SellerProductEditDialogProps) {
  const formId = useId()
  const [image, setImage] = useState('')
  const [description, setDescription] = useState('')
  const [longDescription, setLongDescription] = useState('')
  const [priceInput, setPriceInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !product) return
    setImage(product.image)
    setDescription(product.description)
    setLongDescription(product.longDescription ?? '')
    setPriceInput(String(product.price))
    setError(null)
  }, [open, product])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!product) return
    const trimmedImage = image.trim()
    const trimmedDesc = description.trim()
    if (!trimmedImage) {
      setError('Укажите путь или URL картинки')
      return
    }
    if (!trimmedDesc) {
      setError('Краткое описание не может быть пустым')
      return
    }
    const price = Number(priceInput.replace(/\s/g, '').replace(',', '.'))
    if (!Number.isFinite(price) || price < 0) {
      setError('Введите корректную цену')
      return
    }
    setError(null)
    onSave(product.id, {
      image: trimmedImage,
      description: trimmedDesc,
      longDescription: longDescription.trim() || undefined,
      price: Math.round(price),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {product ? (
        <DialogContent className="max-w-md gap-4 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Редактирование товара</DialogTitle>
            <DialogDescription className="text-left">
              {product.title} — изменения сохраняются только в этой сессии на панели продавца
            </DialogDescription>
          </DialogHeader>
          <form id={formId} onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`${formId}-image`}>Картинка (путь или URL)</Label>
              <Input
                id={`${formId}-image`}
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="/images/example.png"
                autoComplete="off"
              />
              <div className="overflow-hidden rounded-lg border bg-muted/40">
                <img
                  key={image.trim() || product.image}
                  src={image.trim() || product.image}
                  alt="Превью"
                  className="h-auto max-h-[200px] w-full object-cover"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${formId}-desc`}>Краткое описание (на карточке)</Label>
              <textarea
                id={`${formId}-desc`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={cn(textareaClass, 'min-h-[72px]')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${formId}-long`}>Полное описание (в окне товара)</Label>
              <textarea
                id={`${formId}-long`}
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
                className={textareaClass}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${formId}-price`}>Цена (₽)</Label>
              <Input
                id={`${formId}-price`}
                type="text"
                inputMode="decimal"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                autoComplete="off"
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </form>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" form={formId}>
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  )
}
