import { NavLink } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import { Logo } from './Logo'
import { NAV_ASSETS, NAV_FOOT, NAV_MAIN, type NavItem } from './nav'
import styles from './Sidebar.module.css'

function Item({ item, badge }: { item: NavItem; badge?: number }) {
  return (
    <NavLink
      to={item.to}
      end={item.to === '/app'}
      data-testid={item.testId}
      className={({ isActive }) => `${styles.item} ${isActive ? styles.itemOn : ''}`}
    >
      <Icon name={item.icon} size={18} />
      <span>{item.label}</span>
      {badge ? <span className={styles.count}>{badge}</span> : null}
    </NavLink>
  )
}

export function Sidebar({ unread, user }: { unread: number; user: { name: string; email: string } }) {
  const initials = user.name.split(' ').map(w => w[0]).slice(0, 2).join('')
  return (
    <aside className={styles.sidebar} aria-label="Основная навигация">
      <div className={styles.logo}>
        <Logo size={34} />
      </div>

      <div className={styles.group}>
        <div className={styles.groupLabel}>Основное</div>
        {NAV_MAIN.map(i => <Item key={i.to} item={i} />)}
      </div>

      <div className={styles.group}>
        <div className={styles.groupLabel}>Мои средства</div>
        {NAV_ASSETS.map(i => <Item key={i.to} item={i} />)}
      </div>

      <div className={styles.spacer} />

      {NAV_FOOT.map(i => <Item key={i.to} item={i} badge={i.to.endsWith('notifications') ? unread : undefined} />)}

      <div className={styles.user}>
        <span className={styles.avatar}>{initials}</span>
        <div className={styles.userText}>
          <div className={styles.userName}>{user.name}</div>
          <div className={styles.userMail}>{user.email}</div>
        </div>
      </div>
    </aside>
  )
}
