import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'

interface Props {
  sectionName: string
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class SectionErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[${this.props.sectionName}]`, error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex flex-col items-center justify-center gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center"
          role="alert"
        >
          <AlertCircle className="h-12 w-12 text-destructive" aria-hidden />
          <div>
            <p className="font-medium text-destructive">
              Ошибка загрузки секции «{this.props.sectionName}»
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Попробуйте обновить страницу или обратитесь в поддержку
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => this.setState({ hasError: false })}
          >
            Попробовать снова
          </Button>
        </div>
      )
    }

    return this.props.children
  }
}
