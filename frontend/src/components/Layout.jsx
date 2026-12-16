/* Каркас приложения: боковое меню, шапка страницы, подпись пользователя. */
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { logout, useStore } from '../data/store.js'

const GROUPS = [
  {
    title: 'Основное',
    links: [
      { to: '/app', label: 'Главная', end: true },
      { to: '/app/operations', label: 'Операции' },
      { to: '/app/budgets', label: 'Бюджеты' },
      { to: '/app/analytics', label: 'Аналитика' },
    ],
  },
  {
    title: 'Мои средства',
    links: [
      { to: '/app/accounts', label: 'Счета и карты' },
      { to: '/app/goals', label: 'Цели' },
      { to: '/app/subscriptions', label: 'Подписки' },
      { to: '/app/cashback', label: 'Кэшбэк' },
    ],
  },
  {
    title: 'Сервис',
    links: [
      { to: '/app/notifications', label: 'Уведомления' },
      { to: '/app/settings', label: 'Настройки' },
    ],
  },
]

const TITLES = {
  '/app': ['Главная', 'Свободная сумма и последние операции'],
  '/app/operations': ['Операции', 'Лента расходов и доходов'],
  '/app/budgets': ['Бюджеты', 'Лимиты месяца по категориям'],
  '/app/analytics': ['Аналитика', 'Куда уходят деньги'],
  '/app/accounts': ['Счета и карты', 'Балансы и структура средств'],
  '/app/goals': ['Цели', 'Накопления и сроки'],
  '/app/subscriptions': ['Подписки', 'Регулярные списания'],
  '/app/cashback': ['Кэшбэк', 'Начисления и партнёры'],
  '/app/notifications': ['Уведомления', 'События по счёту'],
  '/app/settings': ['Настройки', 'Профиль и параметры'],
}

export function AppShell() {
  const { user, notifications } = useStore()
  const location = useLocation()
  const [title, subtitle] = TITLES[location.pathname] || ['FinTrack', '']
  const unread = notifications.filter((notification) => !notification.isRead).length

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">F</span>
          <span className="brand-name">FinTrack</span>
        </div>

        <nav className="nav">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <div className="nav-title">{group.title}</div>
              {group.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  aria-label={link.label}
                  className={({ isActive }) => (isActive ? 'active' : '')}
                >
                  <span className="nav-dot" />
                  {link.label}
                  {link.to === '/app/notifications' && unread > 0 && (
                    <span className="chip chip-accent" aria-hidden="true" style={{ marginLeft: 'auto', height: 20 }}>{unread}</span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="user-line">
            <span className="avatar">{user?.initials || 'АС'}</span>
            <div>
              {user?.name}
              <small>{user?.email}</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="page-head">
          <div>
            <div className="page-kicker">{new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            <h1 className="page-title">{title}</h1>
            {subtitle && <div className="small muted">{subtitle}</div>}
          </div>
          <button type="button" className="btn btn-sm" onClick={logout}>Выйти</button>
        </header>

        <Outlet />
      </main>
    </div>
  )
}
