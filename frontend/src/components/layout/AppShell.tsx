import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TabBar } from './TabBar'
import { Topbar } from './Topbar'
import { AnimatedBackdrop } from './AnimatedBackdrop'
import { useAuth } from '../../contexts/auth-context'
import { useToast } from '../../contexts/toast-context'
import styles from './AppShell.module.css'
import { matchMeta } from '../../router/meta'
import { insightsApi } from '../../api/insights.api'

/** Экраны верхнего уровня живут в таб-баре — им кнопка «назад» не нужна. */
const ROOT_SCREENS = ['/app', '/app/operations', '/app/budgets', '/app/analytics']

function backTarget(pathname: string): string | undefined {
  if (ROOT_SCREENS.includes(pathname)) return undefined
  if (pathname.startsWith('/app/operations/')) return '/app/operations'
  if (pathname.startsWith('/app/accounts/')) return '/app/accounts'
  return '/app'
}

/** Приветствие для мобильной Главной — по времени суток. */
function greeting(): string {
  const hour = new Date().getHours()
  if (hour < 5) return 'Доброй ночи'
  if (hour < 12) return 'Доброе утро'
  if (hour < 18) return 'Добрый день'
  return 'Добрый вечер'
}

export function AppShell() {
  const { pathname } = useLocation()
  const meta = matchMeta(pathname)
  const { user } = useAuth()
  const { items } = useToast()
  const [unread, setUnread] = useState(0)
  const isMain = pathname === '/app'

  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])

  useEffect(() => {
    let alive = true
    insightsApi.notifications().then(list => {
      if (alive && list) setUnread(list.filter(n => !n.isRead).length)
    })
    return () => { alive = false }
  }, [pathname])

  const userName = user?.name ?? 'Алексей Сидоров'

  return (
    <div className={styles.shell}>
      <Sidebar unread={unread} user={{ name: userName, email: user?.email ?? 'alexey.sid@mail.com' }} />
      <div className={styles.right}>
        <Topbar
          eyebrow={meta.eyebrow}
          title={meta.title}
          unread={unread}
          backTo={backTarget(pathname)}
          mobileEyebrow={isMain ? greeting() : undefined}
          mobileTitle={isMain ? userName : undefined}
        />
        <main className={styles.content}>
          <AnimatedBackdrop />
          <div key={pathname} className={styles.contentInner}><Outlet /></div>
        </main>
      </div>
      <TabBar />
      <div className={styles.toasts} aria-live="polite">
        {items.map(t => <div key={t.id} className={`${styles.toast} ${styles[t.tone]}`}>{t.text}</div>)}
      </div>
    </div>
  )
}
