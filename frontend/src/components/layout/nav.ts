import type { IconName } from '../ui/Icon'

export interface NavItem {
  to: string
  label: string
  icon: IconName
  testId: string
}

export const NAV_MAIN: NavItem[] = [
  { to: '/app', label: 'Главная', icon: 'home', testId: 'nav-main' },
  { to: '/app/operations', label: 'Операции', icon: 'swap', testId: 'nav-operations' },
  { to: '/app/budgets', label: 'Бюджеты', icon: 'card', testId: 'nav-budgets' },
  { to: '/app/analytics', label: 'Аналитика', icon: 'chart', testId: 'nav-analytics' },
]

export const NAV_ASSETS: NavItem[] = [
  { to: '/app/goals', label: 'Цели', icon: 'target', testId: 'nav-goals' },
  { to: '/app/accounts', label: 'Счета и карты', icon: 'wallet', testId: 'nav-accounts' },
  { to: '/app/subscriptions', label: 'Подписки', icon: 'repeat', testId: 'nav-subscriptions' },
  { to: '/app/cashback', label: 'Кэшбэк', icon: 'gift', testId: 'nav-cashback' },
]

export const NAV_FOOT: NavItem[] = [
  { to: '/app/notifications', label: 'Уведомления', icon: 'bell', testId: 'nav-notifications' },
  { to: '/app/settings', label: 'Настройки', icon: 'gear', testId: 'nav-settings' },
]
