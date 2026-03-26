import { RouterProvider } from 'react-router-dom'
import { ThemeProvider } from '@shared/lib/theme'
import { StoreProvider } from './providers/StoreProvider'
import { QueryProvider } from './providers/QueryProvider'
import { router } from './routes'

function App() {
  return (
    <StoreProvider>
      <QueryProvider>
        <ThemeProvider>
          <RouterProvider router={router} />
        </ThemeProvider>
      </QueryProvider>
    </StoreProvider>
  )
}

export default App
