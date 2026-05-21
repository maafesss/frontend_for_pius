import { RouterProvider } from 'react-router-dom'
import { ThemeProvider } from '@shared/lib/theme'
import { StoreProvider } from './providers/StoreProvider'
import { QueryProvider } from './providers/QueryProvider'
import { AuthBootstrap } from './providers/AuthBootstrap'
import { router } from './routes'

function App() {
  return (
    <StoreProvider>
      <AuthBootstrap>
        <QueryProvider>
          <ThemeProvider>
            <RouterProvider router={router} />
          </ThemeProvider>
        </QueryProvider>
      </AuthBootstrap>
    </StoreProvider>
  )
}

export default App
