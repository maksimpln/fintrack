import styles from './AnimatedBackdrop.module.css'

/**
 * Живой фон контентной зоны: медленные световые пятна, тонкая сетка и
 * плывущие линии. Декоративный слой, поэтому aria-hidden и без интерактива.
 */
export function AnimatedBackdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <span className={`${styles.blob} ${styles.blobAccent}`} />
      <span className={`${styles.blob} ${styles.blobBrand}`} />

      <svg className={styles.lines} viewBox="0 0 1400 800" preserveAspectRatio="xMidYMid slice"
        focusable="false">
        <defs>
          <linearGradient id="flow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
            <stop offset="45%" stopColor="var(--accent)" stopOpacity=".28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="flowBrand" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--brand)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--brand)" stopOpacity=".22" />
            <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path className={styles.flowA} d="M-100 420 Q280 320 620 420 T1500 380" fill="none"
          stroke="url(#flow)" strokeWidth="1.4" strokeDasharray="220 900" strokeLinecap="round" />
        <path className={styles.flowB} d="M-100 520 Q320 400 680 520 T1500 460" fill="none"
          stroke="url(#flowBrand)" strokeWidth="1.2" strokeDasharray="180 1100" strokeLinecap="round" />
      </svg>
    </div>
  )
}
