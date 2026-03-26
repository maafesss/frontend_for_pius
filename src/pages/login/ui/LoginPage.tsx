import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@features/auth'
import { ROUTES } from '@shared/config/routes'
import { TEST_BUYER, TEST_SELLER } from '@shared/config/testCredentials'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

type LoginRole = 'buyer' | 'seller'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [loginRole, setLoginRole] = useState<LoginRole>('buyer')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const fromPath = (location.state as { from?: { pathname: string } })?.from?.pathname

  const validateLogin = (email: string, password: string): boolean => {
    const err: Record<string, string> = {}
    if (!email.trim()) err.email = 'Введите email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) err.email = 'Некорректный email'
    if (!password) err.password = 'Введите пароль'
    else if (password.length < 6) err.password = 'Пароль не менее 6 символов'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const validateRegister = (
    name: string,
    email: string,
    password: string,
    confirmPassword: string
  ): boolean => {
    const err: Record<string, string> = {}
    if (!name.trim()) err.name = 'Введите имя'
    if (!email.trim()) err.email = 'Введите email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) err.email = 'Некорректный email'
    if (!password) err.password = 'Введите пароль'
    else if (password.length < 6) err.password = 'Пароль не менее 6 символов'
    if (password !== confirmPassword) err.confirmPassword = 'Пароли не совпадают'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const handleLoginSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.trim()
    const password = (form.elements.namedItem('password') as HTMLInputElement).value
    if (!validateLogin(email, password)) return

    if (loginRole === 'buyer') {
      if (
        email.toLowerCase() !== TEST_BUYER.email.toLowerCase() ||
        password !== TEST_BUYER.password
      ) {
        setErrors({ form: 'Неверный email или пароль' })
        return
      }
    }

    if (loginRole === 'seller') {
      if (
        email.toLowerCase() !== TEST_SELLER.email.toLowerCase() ||
        password !== TEST_SELLER.password
      ) {
        setErrors({ form: 'Неверный email или пароль' })
        return
      }
    }

    login(loginRole)

    if (loginRole === 'seller') {
      const sellerDest =
        fromPath?.startsWith('/seller') && fromPath !== ROUTES.LOGIN ? fromPath : ROUTES.SELLER
      navigate(sellerDest, { replace: true })
      return
    }

    const buyerDest =
      fromPath &&
      !fromPath.startsWith('/seller') &&
      fromPath !== ROUTES.LOGIN
        ? fromPath
        : ROUTES.DASHBOARD
    navigate(buyerDest, { replace: true })
  }

  const handleRegisterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const name = (form.elements.namedItem('name') as HTMLInputElement).value
    const email = (form.elements.namedItem('reg-email') as HTMLInputElement).value
    const password = (form.elements.namedItem('reg-password') as HTMLInputElement).value
    const confirmPassword = (form.elements.namedItem('confirmPassword') as HTMLInputElement).value
    if (!validateRegister(name, email, password, confirmPassword)) return
    login('buyer')
    const buyerDest =
      fromPath &&
      !fromPath.startsWith('/seller') &&
      fromPath !== ROUTES.LOGIN
        ? fromPath
        : ROUTES.DASHBOARD
    navigate(buyerDest, { replace: true })
  }

  return (
    <div className="flex justify-center items-start py-8 px-4 min-h-[400px]">
      <Card className="w-full max-w-[400px] hover:translate-y-0 hover:shadow-[var(--shadow-card)]">
        <CardContent className="pt-6">
          <Tabs defaultValue="login" onValueChange={() => setErrors({})}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Вход</TabsTrigger>
              <TabsTrigger value="register">Регистрация</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <CardTitle className="text-lg mb-4">Вход в аккаунт</CardTitle>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={loginRole === 'buyer' ? 'default' : 'outline'}
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setLoginRole('buyer')
                      setErrors((e) => {
                        const next = { ...e }
                        delete next.form
                        return next
                      })
                    }}
                  >
                    Покупатель
                  </Button>
                  <Button
                    type="button"
                    variant={loginRole === 'seller' ? 'default' : 'outline'}
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setLoginRole('seller')
                      setErrors((e) => {
                        const next = { ...e }
                        delete next.form
                        return next
                      })
                    }}
                  >
                    Продавец
                  </Button>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="example@mail.ru"
                    autoComplete="email"
                    className={cn(errors.email && 'border-destructive')}
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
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
                    <p className="text-sm text-destructive">{errors.password}</p>
                  )}
                </div>
                {errors.form && (
                  <p className="text-sm text-destructive">{errors.form}</p>
                )}
                <Button type="submit" className="w-full" size="lg">
                  Войти
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="register">
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <CardTitle className="text-lg mb-4">Регистрация</CardTitle>
                <div className="space-y-2">
                  <Label htmlFor="name">Имя</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Иван Иванов"
                    autoComplete="name"
                    className={cn(errors.name && 'border-destructive')}
                  />
                  {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-email">Email</Label>
                  <Input
                    id="reg-email"
                    name="reg-email"
                    type="email"
                    placeholder="example@mail.ru"
                    autoComplete="email"
                    className={cn(errors.email && 'border-destructive')}
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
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
                    <p className="text-sm text-destructive">{errors.password}</p>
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
                    className={cn(errors.confirmPassword && 'border-destructive')}
                  />
                  {errors.confirmPassword && (
                    <p className="text-sm text-destructive">{errors.confirmPassword}</p>
                  )}
                </div>
                <Button type="submit" className="w-full" size="lg">
                  Зарегистрироваться
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
