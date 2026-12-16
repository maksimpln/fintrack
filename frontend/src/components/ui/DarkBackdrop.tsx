import styles from './DarkBackdrop.module.css'

/**
 * Единая фактура тёмных hero-блоков: сетка, мягкое свечение и медленная
 * линия. Держим один визуальный язык на Главной, в Кэшбэке и Подписках.
 */
export function DarkBackdrop({ tone = 'accent' }: { tone?: 'accent' | 'brand' }) {
  return (
    <div className={styles.wrap} aria-hidden="true">
      <span className={`${styles.glow} ${styles[tone]}`} />
      <span className={styles.grid} />
      <svg className={styles.line} viewBox="0 0 900 320" preserveAspectRatio="none" focusable="false">
        <path
          d="M-40 240 C 120 170 260 250 430 196 S 720 104 940 150"
          fill="none"
          stroke="rgba(255,255,255,.10)"
          strokeWidth="1.2"
        />
        <path
          className={styles.dash}
          d="M-40 240 C 120 170 260 250 430 196 S 720 104 940 150"
          fill="none"
          stroke="rgba(255,255,255,.34)"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray="90 1400"
        />
      </svg>
    </div>
  )
}
