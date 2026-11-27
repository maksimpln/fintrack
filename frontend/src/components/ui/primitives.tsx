import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from './Icon'
import styles from './primitives.module.css'

/* ---------- Card ---------- */
export function Card({ children, className = '', style }: {
  children: ReactNode; className?: string; style?: CSSProperties
}) {
  return <section className={`${styles.card} ${className}`} style={style}>{children}</section>
}

export function CardHead({ title, action, to }: {
  title: ReactNode; action?: string; to?: string
}) {
  return (
    <header className={styles.head}>
      <h2 className={styles.title}>{title}</h2>
      {action && to && (
        <Link className={styles.link} to={to}>
          {action}<Icon name="chev" size={14} />
        </Link>
      )}
    </header>
  )
}

/* ---------- Chip ---------- */
export function Chip({ active, children, onClick }: {
  active?: boolean; children: ReactNode; onClick?: () => void
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`${styles.chip} ${active ? styles.chipOn : ''}`}>
      {children}
    </button>
  )
}

/* ---------- Progress ---------- */
export function Progress({ value, tone = 'accent', height = 8 }: {
  value: number; tone?: 'accent' | 'ink' | 'warning' | 'muted'; height?: number
}) {
  const w = Math.max(0, Math.min(100, value))
  return (
    <div className={styles.track} style={{ height }} role="progressbar"
      aria-valuenow={Math.round(w)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`${styles.fill} ${styles[`fill_${tone}`]}`}
        style={{ '--p': w / 100 } as CSSProperties} />
    </div>
  )
}

/* ---------- Tile ---------- */
export function Tile({ icon, tone = 'light', size = 40, radius = 0 }: {
  icon: IconName; tone?: 'light' | 'ink' | 'accent' | 'warm'; size?: number; radius?: number
}) {
  return (
    <span className={`${styles.tile} ${styles[`tile_${tone}`]}`}
      style={{ width: size, height: size, borderRadius: radius }}>
      <Icon name={icon} size={size >= 44 ? 20 : 18} />
    </span>
  )
}

/* ---------- Badge ---------- */
export function Badge({ children, tone = 'light' }: {
  children: ReactNode; tone?: 'light' | 'ink' | 'accent' | 'warn'
}) {
  return <span className={`${styles.badge} ${styles[`badge_${tone}`]}`}>{children}</span>
}

/* ---------- Stat ---------- */
export function Stat({ label, value, note, tone }: {
  label: string; value: ReactNode; note?: ReactNode; tone?: 'accent'
}) {
  return (
    <div className={styles.stat}>
      <div className="label">{label}</div>
      <div className={`${styles.statValue} num`} style={tone === 'accent' ? { color: 'var(--accent)' } : undefined}>
        {value}
      </div>
      {note && <div className={styles.statNote}>{note}</div>}
    </div>
  )
}

/* ---------- Field ---------- */
export function Field({ label, hint, error, children }: {
  label: string; hint?: string; error?: string; children: ReactNode
}) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      {children}
      {error
        ? <span className={styles.fieldError}>{error}</span>
        : hint ? <span className={styles.fieldHint}>{hint}</span> : null}
    </label>
  )
}

/* ---------- Row (операция) ---------- */
export function Row({ icon, title, sub, amount, negative, tone }: {
  icon: IconName; title: string; sub: string; amount: string; negative?: boolean;
  tone?: 'light' | 'ink' | 'accent' | 'warm'
}) {
  return (
    <div className={styles.row}>
      <Tile icon={icon} tone={tone} />
      <div className={styles.rowText}>
        <div className={styles.rowTitle}>{title}</div>
        <div className={styles.rowSub}>{sub}</div>
      </div>
      <div className={`${styles.rowAmount} num`} style={{ color: negative ? 'var(--text)' : 'var(--accent)' }}>
        {amount}
      </div>
    </div>
  )
}
