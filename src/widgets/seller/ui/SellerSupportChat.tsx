import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

const MOCK_MESSAGES = [
  {
    id: '1',
    from: 'buyer',
    text: 'Здравствуйте! Когда будет отправлен заказ SO-1042?',
    time: '10:24',
  },
  {
    id: '2',
    from: 'buyer',
    text: 'Нужна доставка до вечера пятницы, это возможно?',
    time: '10:26',
  },
  {
    id: '3',
    from: 'buyer',
    text: 'Можно ли поменять адрес на пункт выдачи?',
    time: '11:02',
  },
]

export function SellerSupportChat() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        type="button"
        size="icon"
        className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full shadow-lg"
        onClick={() => setOpen(true)}
        aria-label="Открыть чат поддержки"
      >
        <MessageCircle className="h-7 w-7" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
          <SheetHeader className="border-b pb-4 text-left">
            <SheetTitle>Чат с покупателем</SheetTitle>
          </SheetHeader>
          <div className="flex-1 space-y-3 overflow-y-auto py-4">
            <p className="text-xs text-muted-foreground">
              Сообщения по заказу <span className="font-medium text-foreground">SO-1042</span>
            </p>
            {MOCK_MESSAGES.map((m) => (
              <div
                key={m.id}
                className={cn(
                  'max-w-[85%] rounded-lg px-3 py-2 text-sm',
                  m.from === 'buyer'
                    ? 'ml-auto bg-primary/15 text-foreground'
                    : 'bg-muted'
                )}
              >
                <p>{m.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">{m.time}</p>
              </div>
            ))}
          </div>
          <p className="border-t pt-3 text-xs text-muted-foreground">
            Мок: ответы продавца можно добавить позже
          </p>
        </SheetContent>
      </Sheet>
    </>
  )
}
