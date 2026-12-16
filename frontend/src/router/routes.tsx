import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { ProtectedRoute } from './ProtectedRoute'
import { OnboardingPage } from '../pages/onboarding/onboarding.page'
import { MainPage } from '../pages/main/main.page'
import { OperationsPage } from '../pages/operations/operations.page'
import { OperationNewModal } from '../pages/operation-new/operation-new.modal'
import { OperationDetailPage } from '../pages/operation-detail/operation-detail.page'
import { BudgetsPage } from '../pages/budgets/budgets.page'
import { AnalyticsPage } from '../pages/analytics/analytics.page'
import { GoalsPage } from '../pages/goals/goals.page'
import { AccountsPage } from '../pages/accounts/accounts.page'
import { CardDetailPage } from '../pages/card-detail/card-detail.page'
import { TransfersPage } from '../pages/transfers/transfers.page'
import { NotificationsPage } from '../pages/notifications/notifications.page'
import { SubscriptionsPage } from '../pages/subscriptions/subscriptions.page'
import { CashbackPage } from '../pages/cashback/cashback.page'
import { SettingsPage } from '../pages/settings/settings.page'
import { NotFoundPage } from '../pages/not-found/not-found.page'

/* На GitHub Pages приложение живёт в подкаталоге /<repo>/, поэтому роутер
   обязан знать префикс из base — иначе внутренние ссылки уводят в 404. */
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

export const router = createBrowserRouter([
  { path: '/', element: <OnboardingPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/app',
        element: <AppShell />,
        children: [
          { index: true, element: <MainPage /> },
          {
            path: 'operations',
            element: <OperationsPage />,
            children: [{ path: 'new', element: <OperationNewModal /> }],
          },
          { path: 'operations/:id', element: <OperationDetailPage /> },
          { path: 'budgets', element: <BudgetsPage /> },
          { path: 'analytics', element: <AnalyticsPage /> },
          { path: 'goals', element: <GoalsPage /> },
          { path: 'accounts', element: <AccountsPage /> },
          { path: 'accounts/:id', element: <CardDetailPage /> },
          { path: 'transfers', element: <TransfersPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'subscriptions', element: <SubscriptionsPage /> },
          { path: 'cashback', element: <CashbackPage /> },
          { path: 'settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
], { basename })
