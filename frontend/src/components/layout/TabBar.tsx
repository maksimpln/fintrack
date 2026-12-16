import { NavLink } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import styles from './TabBar.module.css'

/* Состав вкладок взят из мобильного макета: четыре раздела, «Счета» живут внутри Главной. */
const TABS = [
  { to: '/app', label: 'Главная', icon: 'home' },
  { to: '/app/operations', label: 'Операции', icon: 'swap' },
  { to: '/app/budgets', label: 'Бюджеты', icon: 'card' },
  { to: '/app/analytics', label: 'Аналитика', icon: 'chart' },
] as const

export function TabBar() {
  return (
    <nav className={styles.bar} aria-label="Мобильная навигация">
      {TABS.map(t => (
        <NavLink key={t.to} to={t.to} end={t.to === '/app'} className={({ isActive }) =>
          `${styles.tab} ${isActive ? styles.tabOn : ''}`}>
          <Icon name={t.icon} size={19} />
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
