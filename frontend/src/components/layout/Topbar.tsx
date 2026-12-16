import { Link } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import styles from './Topbar.module.css'

export function Topbar({ eyebrow, title, unread, onSearch, backTo, mobileEyebrow, mobileTitle }: {
  eyebrow: string; title: string; unread: number; onSearch?: (v: string) => void
  /** Куда вернуться: на мобильных экран получает кнопку «назад», как в макете. */
  backTo?: string
  /** Надзаголовок, который виден только на мобильных (приветствие на Главной). */
  mobileEyebrow?: string
  /** Заголовок для мобильных, когда он отличается от десктопного (имя на Главной). */
  mobileTitle?: string
}) {
  return (
    <header className={styles.topbar} data-back={backTo ? 'true' : undefined}>
      {backTo && (
        <Link to={backTo} className={styles.back} aria-label="Назад">
          <Icon name="chev" size={16} className={styles.backIcon} />
        </Link>
      )}

      <div className={styles.titles}>
        <div className={`label ${styles.eyebrow}`}>{eyebrow}</div>
        {mobileEyebrow && <div className={`label ${styles.mobileEyebrow}`}>{mobileEyebrow}</div>}
        <h1 className={styles.title}>
          {mobileTitle
            ? <><span className={styles.titleDesktop}>{title}</span><span className={styles.titleMobile}>{mobileTitle}</span></>
            : title}
        </h1>
      </div>

      <div className={styles.actions}>
        <div className={styles.search}>
          <Icon name="search" size={17} />
          <input
            type="search" placeholder="Поиск по операциям" aria-label="Поиск по операциям"
            onChange={e => onSearch?.(e.target.value)}
          />
        </div>
        <Link to="/app/notifications" className={styles.iconBtn} aria-label={`Уведомления: ${unread}`}>
          <Icon name="bell" size={18} />
          {unread > 0 && <span className={styles.dot} />}
        </Link>
        <Link to="/app/settings" className={styles.avatar} aria-label="Профиль">АС</Link>
      </div>
    </header>
  )
}
