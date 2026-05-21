import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@features/auth'
import { useGetMeProfileQuery } from '@shared/api/marketplaceApi'
import { useTheme, type Theme } from '@shared/lib/theme'
import { ROUTES } from '@shared/config/routes'
import { Logo } from '@shared/ui/Logo'
import { MenuDropdown } from '@widgets/layout/ui/MenuDropdown'
import { useAppSelector } from '@shared/store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import {
  User,
  LogOut,
  Settings,
  LayoutDashboard,
  Moon,
  Package,
  Sparkles,
  Sun,
} from 'lucide-react'

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'text-sm font-medium px-2 py-1 rounded-md transition-colors no-underline inline-flex items-center gap-1',
    isActive
      ? 'text-primary font-semibold bg-primary/10'
      : 'text-muted-foreground hover:text-primary'
  )

export function Navbar() {
  const { isAuthenticated, role, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const cartCount = useAppSelector((s) => s.cart.items.length)
  const { data: buyerProfile } = useGetMeProfileQuery(undefined, {
    skip: !isAuthenticated || role !== 'buyer',
  })
  const buyerInitials = getInitials(
    buyerProfile?.fullName?.trim() || buyerProfile?.username || 'П'
  )

  const handleLogout = () => {
    logout()
    navigate(ROUTES.HOME)
  }

  if (isAuthenticated && role === 'seller') {
    return (
      <header className="flex-shrink-0 border-b border-border bg-background">
        <nav className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 max-w-[1280px] mx-auto w-full">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to={ROUTES.SELLER}
              className="flex items-center gap-2 font-semibold text-lg text-foreground hover:text-primary transition-colors no-underline"
            >
              <Logo className="w-8 h-8 text-primary" />
              <span>ВАМ</span>
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <NavLink to={ROUTES.SELLER} end className={linkClass}>
              <LayoutDashboard className="h-4 w-4" />
              Аналитика
            </NavLink>
            <NavLink to={ROUTES.SELLER_ORDERS} className={linkClass}>
              <Package className="h-4 w-4" />
              Заказы
            </NavLink>
            <NavLink to={ROUTES.SELLER_NEW} className={linkClass}>
              <Sparkles className="h-4 w-4" />
              Новинки
            </NavLink>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  Меню
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                  Тема оформления
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={theme}
                  onValueChange={(v) => setTheme(v as Theme)}
                >
                  <DropdownMenuRadioItem
                    value="light"
                    className="cursor-pointer"
                  >
                    <Sun className="mr-2 h-4 w-4" />
                    Светлая
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem
                    value="dark"
                    className="cursor-pointer"
                  >
                    <Moon className="mr-2 h-4 w-4" />
                    Тёмная
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Выйти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>
      </header>
    )
  }

  return (
    <header className="flex-shrink-0 border-b border-border bg-background">
      <nav className="flex items-center justify-between px-4 py-4 max-w-[1280px] mx-auto w-full">
        <Link
          to={ROUTES.HOME}
          className="flex items-center gap-2 font-semibold text-lg text-foreground hover:text-primary transition-colors no-underline"
        >
          <Logo className="w-8 h-8 text-primary" />
          <span>ВАМ</span>
        </Link>
        <div className="flex items-center gap-4 sm:gap-6">
          <NavLink to={ROUTES.HOME} end className={linkClass}>
            Главная
          </NavLink>
          <NavLink to={ROUTES.NEW} className={linkClass}>
            Новинки
          </NavLink>
          <NavLink to={ROUTES.CART} className={linkClass}>
            <span className="relative inline-flex items-center gap-1">
              Корзина
              {cartCount > 0 && (
                <Badge
                  variant="destructive"
                  className="ml-0.5 h-5 min-w-5 justify-center px-1 text-[10px]"
                >
                  {cartCount > 99 ? '99+' : cartCount}
                </Badge>
              )}
            </span>
          </NavLink>
          <NavLink to={ROUTES.DASHBOARD} className={linkClass}>
            Кабинет
          </NavLink>
          <div className="flex-1 min-w-2" />
          {isAuthenticated && role === 'buyer' ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative h-9 w-9 rounded-full border"
                  aria-label="Меню профиля"
                >
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="text-xs">
                      {buyerInitials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => navigate(ROUTES.DASHBOARD)}
                >
                  <User className="mr-2 h-4 w-4" />
                  Мой профиль
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => navigate(ROUTES.SETTINGS)}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Настройки
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Выйти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <MenuDropdown />
          )}
        </div>
      </nav>
    </header>
  )
}
