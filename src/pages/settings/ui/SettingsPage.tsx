import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { User, Shield } from 'lucide-react'
import {
  useChangePasswordMutation,
  useGetMeProfileQuery,
  useUpdateMeProfileMutation,
} from '@shared/api/marketplaceApi'
import { getApiErrorMessage } from '@shared/lib/getApiErrorMessage'

type SettingsTab = 'personal' | 'privacy'

const SETTINGS_TABS: { id: SettingsTab; label: string; icon: typeof User }[] = [
  { id: 'personal', label: 'Личные данные', icon: User },
  { id: 'privacy', label: 'Конфиденциальность', icon: Shield },
]

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('personal')
  const { data: profile, isLoading, isError } = useGetMeProfileQuery()
  const [updateMeProfile, { isLoading: savingProfile }] =
    useUpdateMeProfileMutation()
  const [changePassword, { isLoading: savingPassword }] =
    useChangePasswordMutation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [personalSuccess, setPersonalSuccess] = useState(false)
  const [personalError, setPersonalError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  /* eslint-disable react-hooks/set-state-in-effect -- синхронизация полей с профилем API */
  useEffect(() => {
    if (!profile) return
    setName(profile.fullName?.trim() || profile.username)
    setEmail(profile.email?.trim() ?? '')
    setPhone(profile.phone?.trim() ?? '')
  }, [profile])
  /* eslint-enable react-hooks/set-state-in-effect */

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
                {isLoading ? (
                  <p className="text-sm text-muted-foreground">
                    Загрузка профиля…
                  </p>
                ) : isError ? (
                  <p className="text-sm text-destructive">
                    Не удалось загрузить профиль. Проверьте авторизацию и API.
                  </p>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault()
                      setPersonalError('')
                      setPersonalSuccess(false)
                      const trimmed = name.trim()
                      if (!trimmed) {
                        setPersonalError('Укажите имя')
                        return
                      }
                      try {
                        await updateMeProfile({
                          fullName: trimmed,
                          email: email.trim() || null,
                          phone: phone.trim() || null,
                        }).unwrap()
                        setPersonalSuccess(true)
                        setTimeout(() => setPersonalSuccess(false), 3000)
                      } catch {
                        setPersonalError(
                          'Не удалось сохранить. Попробуйте позже.'
                        )
                      }
                    }}
                    className="space-y-4"
                  >
                    {profile && (
                      <p className="text-sm text-muted-foreground">
                        Логин:{' '}
                        <span className="font-medium text-foreground">
                          {profile.username}
                        </span>
                      </p>
                    )}
                    <div className="space-y-2">
                      <Label htmlFor="name">Имя</Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Как к вам обращаться"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Почта</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Номер телефона</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+7 …"
                        autoComplete="tel"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button type="submit" disabled={savingProfile}>
                        {savingProfile ? 'Сохранение…' : 'Сохранить'}
                      </Button>
                      {personalSuccess && (
                        <span className="text-sm text-green-600 dark:text-green-400">
                          Профиль сохранён
                        </span>
                      )}
                      {personalError && (
                        <span className="text-sm text-destructive">
                          {personalError}
                        </span>
                      )}
                    </div>
                  </form>
                )}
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
                  onSubmit={async (e) => {
                    e.preventDefault()
                    setPasswordError('')
                    setPasswordSuccess(false)
                    if (!currentPassword) {
                      setPasswordError('Введите текущий пароль')
                      return
                    }
                    if (newPassword.length < 6) {
                      setPasswordError('Пароль должен быть не менее 6 символов')
                      return
                    }
                    if (newPassword !== confirmPassword) {
                      setPasswordError('Пароли не совпадают')
                      return
                    }
                    try {
                      await changePassword({
                        currentPassword,
                        newPassword,
                      }).unwrap()
                      setPasswordSuccess(true)
                      setCurrentPassword('')
                      setNewPassword('')
                      setConfirmPassword('')
                      setTimeout(() => setPasswordSuccess(false), 3000)
                    } catch (err) {
                      setPasswordError(
                        getApiErrorMessage(
                          err,
                          'Не удалось сменить пароль. Попробуйте позже.'
                        )
                      )
                    }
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
                    <Label htmlFor="confirm-password">
                      Подтвердите новый пароль
                    </Label>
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
                  {passwordSuccess && (
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Пароль изменён
                    </p>
                  )}
                  <Button type="submit" disabled={savingPassword}>
                    {savingPassword ? 'Сохранение…' : 'Сменить пароль'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
