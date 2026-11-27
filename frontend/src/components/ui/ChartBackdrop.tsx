import styles from './ChartBackdrop.module.css'

/**
 * Декоративный фон-график для тёмных карточек: сетка и ломаная.
 * Не данные, а фактура — поэтому aria-hidden и без подписей.
 */
export function ChartBackdrop({ className }: { className?: string }) {
  return (
    <svg className={`${styles.backdrop} ${className ?? ''}`} viewBox="0 0 760 200"
      preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="cb-grid" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M26 0H0V26" fill="none" stroke="rgba(255,255,255,.055)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="760" height="200" fill="url(#cb-grid)" />
      <path d="M0 150 L70 132 L140 140 L210 112 L280 122 L350 96 L420 108 L490 86 L560 96 L630 70 L700 80 L760 58"
        fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}
