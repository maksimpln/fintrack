import styles from './Logo.module.css'

/**
 * Знак FinTrack: тёмная карта с белой линией роста на оранжевой подложке.
 * Взят из макета Pixso (слой «fintrack · card»).
 */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <span className={styles.mark} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 36 36" width={size} height={size} fill="none">
        <g transform="rotate(8 18 18)">
          <rect x="1.6" y="9" width="33.4" height="21" rx="2" fill="var(--accent)" />
          <rect x="5" y="5.4" width="25.8" height="25.8" rx="2" fill="var(--ink)" />
          <path d="M11.6 20.2l5.9-6.5 3.2 2.1 5.7-6.4" stroke="#fff" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </span>
  )
}

export function Logo({ size = 36, withWordmark = true }: { size?: number; withWordmark?: boolean }) {
  return (
    <span className={styles.logo}>
      <LogoMark size={size} />
      {withWordmark && <b className={styles.word}>FinTrack</b>}
    </span>
  )
}
