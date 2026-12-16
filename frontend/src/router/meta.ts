export interface PageMeta { title: string; eyebrow: string }

/** Надзаголовок Главной — сегодняшняя дата, а не зашитая строка из макета. */
function monthLabel(): string {
  const now = new Date()
  const month = now.toLocaleDateString('ru-RU', { month: 'long' })
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${now.getFullYear()}`
}

function todayLabel(): string {
  const raw = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

const TABLE: Array<{ prefix: string; meta: PageMeta }> = [
  { prefix: '/app/settings', meta: { eyebrow: 'Аккаунт', title: 'Настройки' } },
  { prefix: '/app/notifications', meta: { eyebrow: 'Центр уведомлений', title: 'Уведомления' } },
  { prefix: '/app/subscriptions', meta: { eyebrow: 'Мои средства', title: 'Подписки' } },
  { prefix: '/app/cashback', meta: { eyebrow: 'Мои средства', title: 'Кэшбэк и бонусы' } },
  { prefix: '/app/transfers', meta: { eyebrow: 'Платежи и переводы', title: 'Переводы' } },
  { prefix: '/app/goals', meta: { eyebrow: 'Мои средства', title: 'Цели накоплений' } },
  { prefix: '/app/accounts/', meta: { eyebrow: 'Счета и карты · Visa 4021', title: 'Детали карты' } },
  { prefix: '/app/accounts', meta: { eyebrow: 'Мои средства', title: 'Счета и карты' } },
  { prefix: '/app/operations/new', meta: { eyebrow: monthLabel(), title: 'Операции' } },
  { prefix: '/app/operations/', meta: { eyebrow: monthLabel(), title: 'Детали операции' } },
  { prefix: '/app/operations', meta: { eyebrow: monthLabel(), title: 'Операции' } },
  { prefix: '/app/budgets', meta: { eyebrow: monthLabel(), title: 'Бюджеты' } },
  { prefix: '/app/analytics', meta: { eyebrow: monthLabel(), title: 'Аналитика' } },
  { prefix: '/app', meta: { eyebrow: todayLabel(), title: 'Главная' } },
  { prefix: '/', meta: { eyebrow: 'FinTrack', title: 'Вход' } },
]

export function matchMeta(pathname: string): PageMeta {
  const hit = TABLE.find(r => pathname === r.prefix || pathname.startsWith(r.prefix))
  return hit?.meta ?? { eyebrow: 'FinTrack', title: 'Страница' }
}
