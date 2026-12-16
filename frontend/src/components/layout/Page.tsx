import type { ReactNode } from 'react'
import styles from './Page.module.css'

/* Каркас содержимого: колонка контента + правый рельс 336 px */
export function Page({ children, rail }: { children: ReactNode; rail?: ReactNode }) {
  return (
    <div className={`${styles.grid} ${rail ? '' : styles.single}`}>
      <div className={styles.main}>{children}</div>
      {rail && <aside className={styles.rail} aria-label="Сводка">{rail}</aside>}
    </div>
  )
}

export function Stack({ children, gap = 20 }: { children: ReactNode; gap?: number }) {
  return <div className={styles.stack} style={{ gap }}>{children}</div>
}

export function Row2({ children }: { children: ReactNode }) {
  return <div className={styles.row2}>{children}</div>
}

export function Row3({ children }: { children: ReactNode }) {
  return <div className={styles.row3}>{children}</div>
}

export function Row4({ children }: { children: ReactNode }) {
  return <div className={styles.row4}>{children}</div>
}
