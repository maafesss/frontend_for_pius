import { Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '@shared/config/routes'
import { Navbar } from '@widgets/navbar'
import { AssistantChatWidget } from '@widgets/assistant-chat'
import { Footer } from './Footer'

export function Layout() {
  const { pathname } = useLocation()
  const hideFooter = pathname === ROUTES.LOGIN

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-background">
      <Navbar />
      <main className="box-border mx-auto w-full min-w-0 max-w-[1280px] flex-1 px-3 py-6 sm:px-5 sm:py-8">
        <Outlet />
      </main>
      {!hideFooter && <Footer />}
      <AssistantChatWidget />
    </div>
  )
}
