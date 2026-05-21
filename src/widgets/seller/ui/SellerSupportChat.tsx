import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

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
            <SheetTitle>Сообщения по заказам</SheetTitle>
          </SheetHeader>
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center text-sm text-muted-foreground">
            <p>
              Чат с покупателями появится после подключения сервера сообщений.
            </p>
            <p className="text-xs">
              Демо-переписка убрана, чтобы не путать с реальными заказами.
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
