import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { User, Shield } from 'lucide-react'
import { MOCK_PROFILE } from '@shared/config/mockData'

type SettingsTab = 'personal' | 'privacy'

const SETTINGS_TABS: { id: SettingsTab; label: string; icon: typeof User }[] = [
  { id: 'personal', label: 'Личные данные', icon: User },
  { id: 'privacy', label: 'Конфиденциальность', icon: Shield },
]

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('personal')
  const [name, setName] = useState(MOCK_PROFILE.fullName)
  const [email, setEmail] = useState(MOCK_PROFILE.email)
  const [phone, setPhone] = useState(MOCK_PROFILE.phone)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [personalSuccess, setPersonalSuccess] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Настройки</h1>
        <p className="text-muted-foreground">Управление настройками аккаунта</p>
      </div>

      <div className="flex flex-col gap-6 sm:flex-row">
        <aside className="w-full sm:w-56 shrink-0">
          <nav className="space-y-1 rounded-lg border bg-card p-1">
            {SETTINGS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors',
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <tab.icon className="h-4 w-4 shrink-0" />
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          {activeTab === 'personal' && (
            <Card>
              <CardHeader>
                <CardTitle>Личные данные</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setPersonalSuccess(true)
                    setTimeout(() => setPersonalSuccess(false), 3000)
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="name">Имя</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Иван Иванов"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Почта</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@mail.ru"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Номер телефона</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+7 (999) 123-45-67"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <Button type="submit">Сохранить</Button>
                    {personalSuccess && (
                      <span className="text-sm text-green-600 dark:text-green-400">
                        Данные сохранены
                      </span>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
          {activeTab === 'privacy' && (
            <Card>
              <CardHeader>
                <CardTitle>Конфиденциальность</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setPasswordError('')
                    if (newPassword.length < 6) {
                      setPasswordError('Пароль должен быть не менее 6 символов')
                      return
                    }
                    if (newPassword !== confirmPassword) {
                      setPasswordError('Пароли не совпадают')
                      return
                    }
                    setPasswordSuccess(true)
                    setCurrentPassword('')
                    setNewPassword('')
                    setConfirmPassword('')
                    setTimeout(() => setPasswordSuccess(false), 3000)
                  }}
                  className="space-y-4"
                >
                  <h4 className="font-medium">Сменить пароль</h4>
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Текущий пароль</Label>
                    <Input
                      id="current-password"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Новый пароль</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Подтвердите новый пароль</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className={cn(passwordError && 'border-destructive')}
                    />
                  </div>
                  {passwordError && (
                    <p className="text-sm text-destructive">{passwordError}</p>
                  )}
                  <div className="flex items-center gap-3">
                    <Button type="submit">Сменить пароль</Button>
                    {passwordSuccess && (
                      <span className="text-sm text-green-600 dark:text-green-400">
                        Пароль успешно изменён
                      </span>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
