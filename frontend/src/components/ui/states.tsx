import type { ReactNode } from 'react'
import { Button } from './Button'
import { Icon, type IconName } from './Icon'
import styles from './states.module.css'

export function Skeleton({ rows = 3, height = 64 }: { rows?: number; height?: number }) {
  return (
    <div aria-busy="true" aria-live="polite">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={styles.skel} style={{ height }} />
      ))}
    </div>
  )
}

export function EmptyState({ icon = 'chart', title, text, action, onAction }: {
  icon?: IconName; title: string; text: string; action?: string; onAction?: () => void
}) {
  return (
    <div className={styles.state}>
      <span className={styles.stateIcon}><Icon name={icon} size={22} /></span>
      <div className={styles.stateTitle}>{title}</div>
      <p className={styles.stateText}>{text}</p>
      {action && <Button variant="primary" size="sm" onClick={onAction}>{action}</Button>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className={styles.state} role="alert">
      <span className={`${styles.stateIcon} ${styles.stateIconDanger}`}><Icon name="bolt" size={22} /></span>
      <div className={styles.stateTitle}>Не удалось загрузить данные</div>
      <p className={styles.stateText}>{message}</p>
      <Button variant="ghost" size="sm" onClick={onRetry} icon={<Icon name="repeat" size={15} />}>
        Повторить
      </Button>
    </div>
  )
}

export function StatusPill({ tone, children }: { tone: 'ok' | 'warn' | 'muted'; children: ReactNode }) {
  return <span className={`${styles.pill} ${styles[`pill_${tone}`]}`}>{children}</span>
}
