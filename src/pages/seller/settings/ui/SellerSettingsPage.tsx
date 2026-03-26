import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function SellerSettingsPage() {
  const [shopName, setShopName] = useState('Магазин «ВАМ»')
  const [slug, setSlug] = useState('vam-shop')
  const [description, setDescription] = useState(
    'Товары для дома и электроника с доставкой по России.'
  )
  const [inn, setInn] = useState('7701234567')
  const [account, setAccount] = useState('40702810000000012345')
  const [schedule, setSchedule] = useState('Пн–Пт 9:00–18:00, Сб 10:00–15:00')
  const [logoName, setLogoName] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert('Настройки магазина сохранены (мок)')
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">Настройки магазина</h1>
        <p className="text-muted-foreground">Реквизиты и внешний вид</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Данные магазина</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="shop-name">Название магазина</Label>
              <Input
                id="shop-name"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Слаг (уникальный URL)</Label>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="shrink-0">vam.ru/s/</span>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.replace(/\s+/g, '-'))}
                  className="flex-1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="desc">Описание магазина</Label>
              <textarea
                id="desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inn">ИНН</Label>
              <Input id="inn" value={inn} onChange={(e) => setInn(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account">Расчётный счёт</Label>
              <Input
                id="account"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="schedule">График работы</Label>
              <Input
                id="schedule"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo">Логотип магазина</Label>
              <Input
                id="logo"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  setLogoName(f?.name ?? null)
                }}
                className="cursor-pointer"
              />
              {logoName && (
                <p className="text-xs text-muted-foreground">Выбран файл: {logoName}</p>
              )}
            </div>
            <Button type="submit">Сохранить</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
