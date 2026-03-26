import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const footerItems = [
  {
    label: 'Контакты',
    content: (
      <div className="flex flex-col gap-1 p-2">
        <a href="tel:+73333333333" className="text-sm text-foreground hover:text-primary transition-colors">
          +7 333 333 33 33
        </a>
        <a href="mailto:vam@vaml.ro" className="text-sm text-foreground hover:text-primary transition-colors">
          vam@vaml.ro
        </a>
      </div>
    ),
  },
  {
    label: 'Адрес',
    content: <span className="text-sm px-2 py-1">улица Шокина, МИЭТ</span>,
  },
  {
    label: 'Отзывы',
    content: <span className="text-sm px-2 py-1">Скоро здесь появятся отзывы</span>,
  },
]

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="flex-shrink-0 border-t border-border py-6 px-6 text-center bg-background">
      <div className="flex flex-wrap justify-center gap-2 mb-4">
        {footerItems.map(({ label, content }) => (
          <DropdownMenu key={label}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                {label}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="min-w-[160px]">
              {content}
            </DropdownMenuContent>
          </DropdownMenu>
        ))}
      </div>
      <p className="text-sm text-muted-foreground m-0">© {year} ВАМ. Все права защищены.</p>
    </footer>
  )
}
