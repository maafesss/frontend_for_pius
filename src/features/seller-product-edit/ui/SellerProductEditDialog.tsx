import { useEffect, useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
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
import { resolveProductImageUrl } from '@shared/lib/mapApiProductToCatalog'

const textareaClass =
  'flex min-h-[88px] w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-[all] duration-200 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50'

export type SellerProductSavePayload = Pick<
  CatalogProduct,
  'image' | 'description' | 'price'
>

type SellerProductEditDialogProps = {
  product: CatalogProduct | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (
    id: string,
    payload: SellerProductSavePayload
  ) => void | Promise<void>
}

export function SellerProductEditDialog({
  product,
  open,
  onOpenChange,
  onSave,
}: SellerProductEditDialogProps) {
  const formId = useId()
  const [imageUrl, setImageUrl] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [objectPreviewUrl, setObjectPreviewUrl] = useState<string | null>(null)
  const [description, setDescription] = useState('')
  const [priceInput, setPriceInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [uploadProductImage, { isLoading: uploading }] =
    useUploadProductImageMutation()

  /* eslint-disable react-hooks/set-state-in-effect -- сброс формы и превью изображения */
  useEffect(() => {
    if (!open || !product) return
    setImageUrl(product.image)
    setImageFile(null)
    setDescription(product.longDescription ?? product.description)
    setPriceInput(String(product.price))
    setError(null)
  }, [open, product])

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

  const previewSrc =
    objectPreviewUrl ??
    resolveProductImageUrl(imageUrl.trim() || null) ??
    (product ? resolveProductImageUrl(product.image) : undefined)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!product) return
    const trimmedDesc = description.trim()
    if (!trimmedDesc) {
      setError('Описание не может быть пустым')
      return
    }
    const price = Number(priceInput.replace(/\s/g, '').replace(',', '.'))
    if (!Number.isFinite(price) || price < 0) {
      setError('Введите корректную цену')
      return
    }

    let finalImage = imageUrl.trim()
    if (imageFile) {
      try {
        const { relativeUrl } = await uploadProductImage(imageFile).unwrap()
        finalImage = productImageUrlFromUploadResponse(relativeUrl)
      } catch {
        setError(
          'Не удалось загрузить файл. Проверьте формат (jpg, png, webp, gif).'
        )
        return
      }
    }
    if (!finalImage) {
      setError('Прикрепите изображение')
      return
    }

    setError(null)
    try {
      await Promise.resolve(
        onSave(product.id, {
          image: finalImage,
          description: trimmedDesc,
          price: Math.round(price),
        })
      )
      onOpenChange(false)
    } catch {
      setError('Не удалось сохранить товар.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {product ? (
        <DialogContent className="max-w-md gap-4 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Редактирование товара</DialogTitle>
          </DialogHeader>
          <form
            id={formId}
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor={`${formId}-image-file`}>Картинка</Label>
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
                {previewSrc ? (
                  <img
                    key={previewSrc}
                    src={previewSrc}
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
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Отмена
            </Button>
            <Button type="submit" form={formId} disabled={uploading}>
              {uploading ? 'Загрузка…' : 'Сохранить'}
            </Button>
          </DialogFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  )
}
