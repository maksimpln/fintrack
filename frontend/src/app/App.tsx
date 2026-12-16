import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from '../contexts/auth-context'
import { SettingsProvider } from '../contexts/settings-context'
import { FiltersProvider } from '../contexts/filters-context'
import { ToastProvider } from '../contexts/toast-context'
import { router } from '../router/routes'

export function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <FiltersProvider>
          <ToastProvider>
            <RouterProvider router={router} />
          </ToastProvider>
        </FiltersProvider>
      </AuthProvider>
    </SettingsProvider>
  )
}
