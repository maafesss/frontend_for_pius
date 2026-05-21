import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@features/auth'
import {
  useLoginMutation,
  useRegisterBuyerMutation,
  useRegisterSellerMutation,
} from '@shared/api/marketplaceApi'
import { ROUTES } from '@shared/config/routes'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

type UiRole = 'buyer' | 'seller'

function mapApiRoleToUi(role: string | undefined): UiRole {
  return role === 'SELLER' ? 'seller' : 'buyer'
}

const LOGIN_MIN = 3
const LOGIN_MAX = 64

function validateLoginString(login: string): string | null {
  const t = login.trim()
  if (!t) return 'Введите логин'
  if (t.length < LOGIN_MIN) return `Логин не короче ${LOGIN_MIN} символов`
  if (t.length > LOGIN_MAX) return `Логин не длиннее ${LOGIN_MAX} символов`
  if (/\s/.test(t)) return 'Логин не должен содержать пробелы'
  return null
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  /** Только для вкладки «Регистрация»: кого регистрируем */
  const [registerRole, setRegisterRole] = useState<UiRole>('buyer')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [loginApi, { isLoading: isLoginLoading }] = useLoginMutation()
  const [registerBuyer, { isLoading: isRegBuyerLoading }] =
    useRegisterBuyerMutation()
  const [registerSeller, { isLoading: isRegSellerLoading }] =
    useRegisterSellerMutation()

  const fromPath = (location.state as { from?: { pathname: string } })?.from
    ?.pathname

  const validateLogin = (loginStr: string, password: string): boolean => {
    const err: Record<string, string> = {}
    const le = validateLoginString(loginStr)
    if (le) err.login = le
    if (!password) err.password = 'Введите пароль'
    else if (password.length < 6) err.password = 'Пароль не менее 6 символов'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const validateRegister = (
    name: string,
    loginStr: string,
    password: string,
    confirmPassword: string
  ): boolean => {
    const err: Record<string, string> = {}
    if (!name.trim()) err.name = 'Введите имя'
    const le = validateLoginString(loginStr)
    if (le) err.regLogin = le
    if (!password) err.password = 'Введите пароль'
    else if (password.length < 6) err.password = 'Пароль не менее 6 символов'
    if (password !== confirmPassword)
      err.confirmPassword = 'Пароли не совпадают'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const loginStr = (
      form.elements.namedItem('login') as HTMLInputElement
    ).value.trim()
    const password = (form.elements.namedItem('password') as HTMLInputElement)
      .value
    if (!validateLogin(loginStr, password)) return

    try {
      const data = await loginApi({ username: loginStr, password }).unwrap()
      localStorage.setItem('token', data.token)
      const uiRole = mapApiRoleToUi(data.role)
      login(uiRole)

      if (uiRole === 'seller') {
        const sellerDest =
          fromPath?.startsWith('/seller') && fromPath !== ROUTES.LOGIN
            ? fromPath
            : ROUTES.SELLER
        navigate(sellerDest, { replace: true })
        return
      }

      const buyerDest =
        fromPath && !fromPath.startsWith('/seller') && fromPath !== ROUTES.LOGIN
          ? fromPath
          : ROUTES.DASHBOARD
      navigate(buyerDest, { replace: true })
    } catch {
      setErrors({ form: 'Неверный логин или пароль' })
    }
  }

  const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const name = (form.elements.namedItem('name') as HTMLInputElement).value
    const loginStr = (
      form.elements.namedItem('reg-login') as HTMLInputElement
    ).value.trim()
    const password = (
      form.elements.namedItem('reg-password') as HTMLInputElement
    ).value
    const confirmPassword = (
      form.elements.namedItem('confirmPassword') as HTMLInputElement
    ).value
    if (!validateRegister(name, loginStr, password, confirmPassword)) return

    try {
      const fullName = name.trim()
      if (registerRole === 'seller') {
        await registerSeller({
          username: loginStr,
          password,
          fullName,
        }).unwrap()
      } else {
        await registerBuyer({ username: loginStr, password, fullName }).unwrap()
      }
      const data = await loginApi({ username: loginStr, password }).unwrap()
      localStorage.setItem('token', data.token)
      const uiRole = mapApiRoleToUi(data.role)
      login(uiRole)

      if (uiRole === 'seller') {
        navigate(ROUTES.SELLER, { replace: true })
        return
      }
      const buyerDest =
        fromPath && !fromPath.startsWith('/seller') && fromPath !== ROUTES.LOGIN
          ? fromPath
          : ROUTES.DASHBOARD
      navigate(buyerDest, { replace: true })
    } catch {
      setErrors({
        form: 'Не удалось зарегистрироваться. Возможно, логин уже занят.',
      })
    }
  }

  const authBusy = isLoginLoading || isRegBuyerLoading || isRegSellerLoading

  return (
    <div className="flex justify-center items-start py-8 px-4 min-h-[400px]">
      <Card className="w-full max-w-[400px] hover:translate-y-0 hover:shadow-[var(--shadow-card)]">
        <CardContent className="pt-6">
          <Tabs
            defaultValue="login"
            onValueChange={() => {
              setErrors({})
            }}
          >
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Вход</TabsTrigger>
              <TabsTrigger value="register">Регистрация</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <CardTitle className="text-lg mb-4">Вход в аккаунт</CardTitle>
                <p className="text-xs text-muted-foreground">
                  Роль определяется автоматически по вашей учётной записи.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="login">Логин</Label>
                  <Input
                    id="login"
                    name="login"
                    type="text"
                    placeholder="Например, ivan или ivan@mail.ru"
                    autoComplete="username"
                    className={cn(errors.login && 'border-destructive')}
                  />
                  {errors.login && (
                    <p className="text-sm text-destructive">{errors.login}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Пароль</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className={cn(errors.password && 'border-destructive')}
                  />
                  {errors.password && (
                    <p className="text-sm text-destructive">
                      {errors.password}
                    </p>
                  )}
                </div>
                {errors.form && (
                  <p className="text-sm text-destructive">{errors.form}</p>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={authBusy}
                >
                  {authBusy ? 'Отправка…' : 'Войти'}
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="register">
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <CardTitle className="text-lg mb-4">Регистрация</CardTitle>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={registerRole === 'buyer' ? 'default' : 'outline'}
                    size="sm"
                    className="flex-1"
                    onClick={() => setRegisterRole('buyer')}
                  >
                    Покупатель
                  </Button>
                  <Button
                    type="button"
                    variant={registerRole === 'seller' ? 'default' : 'outline'}
                    size="sm"
                    className="flex-1"
                    onClick={() => setRegisterRole('seller')}
                  >
                    Продавец
                  </Button>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Имя</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Иван Иванов"
                    autoComplete="name"
                    className={cn(errors.name && 'border-destructive')}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive">{errors.name}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-login">Логин</Label>
                  <Input
                    id="reg-login"
                    name="reg-login"
                    type="text"
                    placeholder="Будет использоваться при входе"
                    autoComplete="off"
                    className={cn(errors.regLogin && 'border-destructive')}
                  />
                  {errors.regLogin && (
                    <p className="text-sm text-destructive">
                      {errors.regLogin}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-password">Пароль</Label>
                  <Input
                    id="reg-password"
                    name="reg-password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className={cn(errors.password && 'border-destructive')}
                  />
                  {errors.password && (
                    <p className="text-sm text-destructive">
                      {errors.password}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Подтвердите пароль</Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className={cn(
                      errors.confirmPassword && 'border-destructive'
                    )}
                  />
                  {errors.confirmPassword && (
                    <p className="text-sm text-destructive">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
                {errors.form && (
                  <p className="text-sm text-destructive">{errors.form}</p>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={authBusy}
                >
                  {authBusy ? 'Отправка…' : 'Зарегистрироваться'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
