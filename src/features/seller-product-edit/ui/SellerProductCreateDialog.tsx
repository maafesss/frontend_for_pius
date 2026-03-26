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

export type SellerAddedProductRow = CatalogProduct & { stock: number }

type SellerProductCreateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (row: SellerAddedProductRow) => void
}

export function SellerProductCreateDialog({
  open,
  onOpenChange,
  onCreate,
}: SellerProductCreateDialogProps) {
  const formId = useId()
  const [title, setTitle] = useState('')
  const [image, setImage] = useState('')
  const [description, setDescription] = useState('')
  const [longDescription, setLongDescription] = useState('')
  const [priceInput, setPriceInput] = useState('')
  const [stockInput, setStockInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setTitle('')
    setImage('')
    setDescription('')
    setLongDescription('')
    setPriceInput('')
    setStockInput('')
    setError(null)
  }, [open])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmedTitle = title.trim()
    const trimmedImage = image.trim()
    const trimmedDesc = description.trim()
    if (!trimmedTitle) {
      setError('Введите название товара')
      return
    }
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
    const stockRaw = stockInput.trim() === '' ? '0' : stockInput.trim()
    const stock = Number(stockRaw.replace(/\s/g, ''))
    if (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
      setError('Введите целое неотрицательное число для остатка')
      return
    }
    setError(null)
    const id = `seller-new-${crypto.randomUUID()}`
    onCreate({
      id,
      title: trimmedTitle,
      image: trimmedImage,
      description: trimmedDesc,
      longDescription: longDescription.trim() || undefined,
      price: Math.round(price),
      stock,
    })
    onOpenChange(false)
  }

  const previewSrc = image.trim()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-4 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Новый товар</DialogTitle>
          <DialogDescription className="text-left">
            Заполните поля. Данные сохраняются только в этой сессии на панели продавца
          </DialogDescription>
        </DialogHeader>
        <form id={formId} onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`${formId}-title`}>Название</Label>
            <Input
              id={`${formId}-title`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например, Беспроводные наушники"
              autoComplete="off"
            />
          </div>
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
              {previewSrc ? (
                <img
                  key={previewSrc}
                  src={previewSrc}
                  alt="Превью"
                  className="h-auto max-h-[200px] w-full object-cover"
                />
              ) : (
                <div className="flex min-h-[120px] items-center justify-center px-4 text-center text-sm text-muted-foreground">
                  Превью появится после ввода адреса картинки
                </div>
              )}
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
            <Label htmlFor={`${formId}-long`}>Полное описание</Label>
            <textarea
              id={`${formId}-long`}
              value={longDescription}
              onChange={(e) => setLongDescription(e.target.value)}
              className={textareaClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <div className="space-y-2">
              <Label htmlFor={`${formId}-stock`}>Остаток (шт.)</Label>
              <Input
                id={`${formId}-stock`}
                type="text"
                inputMode="numeric"
                value={stockInput}
                onChange={(e) => setStockInput(e.target.value)}
                placeholder="0"
                autoComplete="off"
              />
            </div>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </form>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Отмена
          </Button>
          <Button type="submit" form={formId}>
            Добавить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
