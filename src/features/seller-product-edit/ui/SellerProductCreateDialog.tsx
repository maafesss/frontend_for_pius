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
import type { CatalogProduct } from '@shared/config/newProducts'
import {
  productImageUrlFromUploadResponse,
  useUploadProductImageMutation,
} from '@shared/api/marketplaceApi'

const textareaClass =
  'flex min-h-[88px] w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-[all] duration-200 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50'

export type SellerAddedProductRow = CatalogProduct & { stock: number }

type SellerProductCreateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (row: SellerAddedProductRow) => void | Promise<void>
}

export function SellerProductCreateDialog({
  open,
  onOpenChange,
  onCreate,
}: SellerProductCreateDialogProps) {
  const formId = useId()
  const [title, setTitle] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [objectPreviewUrl, setObjectPreviewUrl] = useState<string | null>(null)
  const [description, setDescription] = useState('')
  const [priceInput, setPriceInput] = useState('')
  const [stockInput, setStockInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [uploadProductImage, { isLoading: uploading }] =
    useUploadProductImageMutation()

  /* eslint-disable react-hooks/set-state-in-effect -- сброс формы при открытии диалога */
  useEffect(() => {
    if (!open) return
    setTitle('')
    setImageFile(null)
    setDescription('')
    setPriceInput('')
    setStockInput('')
    setError(null)
  }, [open])

  useEffect(() => {
    if (!imageFile) {
      setObjectPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev)
        return null
      })
      return
    }
    const url = URL.createObjectURL(imageFile)
    setObjectPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmedTitle = title.trim()
    const trimmedDesc = description.trim()
    if (!trimmedTitle) {
      setError('Введите название товара')
      return
    }
    if (!imageFile) {
      setError('Прикрепите файл изображения')
      return
    }
    if (!trimmedDesc) {
      setError('Описание не может быть пустым')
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

    let imageStr: string
    try {
      const { relativeUrl } = await uploadProductImage(imageFile).unwrap()
      imageStr = productImageUrlFromUploadResponse(relativeUrl)
    } catch {
      setError(
        'Не удалось загрузить файл. Проверьте формат (jpg, png, webp, gif) и роль продавца.'
      )
      return
    }

    const id = `seller-new-${crypto.randomUUID()}`
    try {
      await Promise.resolve(
        onCreate({
          id,
          title: trimmedTitle,
          image: imageStr,
          description: trimmedDesc,
          price: Math.round(price),
          stock,
        })
      )
      onOpenChange(false)
    } catch {
      setError(
        'Не удалось сохранить товар. Проверьте вход как продавец и уникальность названия.'
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-4 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Новый товар</DialogTitle>
          <DialogDescription className="text-left">
            Товар сохраняется на сервере. Изображение загружается файлом (jpg,
            png, webp, gif).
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
            <Label htmlFor={`${formId}-image-file`}>Изображение (файл)</Label>
            <Input
              id={`${formId}-image-file`}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null
                setImageFile(f)
              }}
              className="cursor-pointer"
            />
            <div className="overflow-hidden rounded-lg border bg-muted/40">
              {objectPreviewUrl ? (
                <img
                  key={objectPreviewUrl}
                  src={objectPreviewUrl}
                  alt="Превью"
                  className="h-auto max-h-[200px] w-full object-cover"
                />
              ) : (
                <div className="flex min-h-[120px] items-center justify-center px-4 text-center text-sm text-muted-foreground">
                  Превью появится после выбора файла
                </div>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${formId}-desc`}>Описание</Label>
            <textarea
              id={`${formId}-desc`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Отмена
          </Button>
          <Button type="submit" form={formId} disabled={uploading}>
            {uploading ? 'Загрузка…' : 'Добавить'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
