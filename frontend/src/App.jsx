/* Маршрутизация: вход и приложение с общим каркасом. */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useStore } from './data/store.js'
import { AppShell } from './components/Layout.jsx'
import { LoginScreen } from './screens/Login.jsx'
import { DashboardScreen } from './screens/Dashboard.jsx'
import { OperationsScreen } from './screens/Operations.jsx'
import { BudgetsScreen } from './screens/Budgets.jsx'
import { AnalyticsScreen } from './screens/Analytics.jsx'
import { AccountsScreen } from './screens/Accounts.jsx'
import { GoalsScreen } from './screens/Goals.jsx'
import { SubscriptionsScreen } from './screens/Subscriptions.jsx'
import { CashbackScreen } from './screens/Cashback.jsx'
import { NotificationsScreen } from './screens/Notifications.jsx'
import { SettingsScreen } from './screens/Settings.jsx'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

function Protected() {
  const { user } = useStore()
  if (!user) return <Navigate to="/" replace />
  return <AppShell />
}

export default function App() {
  const { user } = useStore()

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/app" replace /> : <LoginScreen />} />
        <Route path="/app" element={<Protected />}>
          <Route index element={<DashboardScreen />} />
          <Route path="operations" element={<OperationsScreen />} />
          <Route path="budgets" element={<BudgetsScreen />} />
          <Route path="analytics" element={<AnalyticsScreen />} />
          <Route path="accounts" element={<AccountsScreen />} />
          <Route path="goals" element={<GoalsScreen />} />
          <Route path="subscriptions" element={<SubscriptionsScreen />} />
          <Route path="cashback" element={<CashbackScreen />} />
          <Route path="notifications" element={<NotificationsScreen />} />
          <Route path="settings" element={<SettingsScreen />} />
        </Route>
        <Route path="*" element={<Navigate to={user ? '/app' : '/'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}
