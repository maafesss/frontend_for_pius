import { useAuth } from '../model/useAuth'

export function AuthLoadingGate({ children }: { children: React.ReactNode }) {
  const { authStatus } = useAuth()
  if (authStatus === 'unknown') {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Загрузка…
      </div>
    )
  }
  return <>{children}</>
}
