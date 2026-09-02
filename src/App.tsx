import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import AppRoutes from './routes'
import { ThemeProvider } from './components/common/ThemeProvider'

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AppRoutes />
        <Toaster richColors position="top-right" />
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App