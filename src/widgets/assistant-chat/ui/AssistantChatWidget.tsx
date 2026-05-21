import { useRef, useState, type FormEvent } from 'react'
import { useAuth } from '@features/auth'
import { useAssistantChatMutation } from '@shared/api/marketplaceApi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { Loader2, MessageCircle, Sparkles } from 'lucide-react'

type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  actions?: string[]
}

export function AssistantChatWidget() {
  const { isAuthenticated, role } = useAuth()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Привет! Я помогу подобрать товары и при необходимости добавлю их в корзину. Спросите, что хотите купить.',
    },
  ])
  const [assistantChat, { isLoading }] = useAssistantChatMutation()
  const scrollRef = useRef<HTMLDivElement>(null)

  if (!isAuthenticated || role !== 'buyer') {
    return null
  }

  const sendMessage = async (e?: FormEvent) => {
    e?.preventDefault()
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')

    const history = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome')
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }))

    try {
      const res = await assistantChat({ message: text, history }).unwrap()
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        actions: res.executedActions?.length ? res.executedActions : undefined,
      }
      setMessages((prev) => [...prev, assistantMsg])
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'smooth',
        })
      })
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            'Сейчас не могу ответить. Проверьте, что Ollama запущен и вы вошли в аккаунт.',
        },
      ])
    }
  }

  return (
    <>
      <Button
        type="button"
        size="icon"
        aria-label="Чат с ассистентом"
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg"
        onClick={() => setOpen(true)}
      >
        <Sparkles className="h-6 w-6" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              ИИ-консультант
            </SheetTitle>
            <SheetDescription>
              Подбор товаров и помощь с корзиной
            </SheetDescription>
          </SheetHeader>

          <div
            ref={scrollRef}
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto py-4"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  'max-w-[90%] rounded-lg px-3 py-2 text-sm',
                  m.role === 'user'
                    ? 'ml-auto bg-primary text-primary-foreground'
                    : 'mr-auto bg-muted'
                )}
              >
                <p className="whitespace-pre-wrap">{m.content}</p>
                {m.actions?.length ? (
                  <ul className="mt-2 space-y-1 text-xs opacity-90">
                    {m.actions.map((a, i) => (
                      <li key={i}>✓ {a}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
            {isLoading ? (
              <div className="mr-auto flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Думаю…
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(e) => void sendMessage(e)}
            className="flex gap-2 border-t pt-4"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Спросите о товарах…"
              disabled={isLoading}
              autoComplete="off"
            />
            <Button type="submit" disabled={isLoading || !input.trim()}>
              Отправить
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}
