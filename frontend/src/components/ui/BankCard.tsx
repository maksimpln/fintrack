import { bankOf, paymentSystem } from '../../services/banks'
import { money } from '../../services/money'
import type { Account } from '../../interfaces/domain'
import styles from './BankCard.module.css'

const PS_LABEL: Record<string, string> = { visa: 'VISA', mir: 'МИР', mastercard: 'Mastercard' }

/**
 * Карта как пластик: градиент банка, логотип банка, чип, бесконтактная оплата,
 * маска моноширинным и держатель. Один и тот же компонент на экране счетов,
 * в деталях карты и в списках.
 */
export function BankCard({ account, size = 'md', balance, holder }: {
  account: Account
  size?: 'md' | 'lg' | 'sm'
  balance?: boolean
  holder?: string
}) {
  const bank = bankOf(account)
  const ps = paymentSystem(account)
  const dark = bank.ink === 'light'

  return (
    <div
      className={`${styles.card} ${styles[size]} ${dark ? styles.onDark : styles.onLight}`}
      style={{ background: `linear-gradient(150deg, ${bank.gradient[0]}, ${bank.gradient[1]})` }}
      data-kind={account.kind}
    >
      <div className={styles.top}>
        <span className={styles.bank}>
          <span className={styles.mark} style={{ background: bank.markBg, color: bank.markInk }}>{bank.mark}</span>
          <span className={styles.bankName}>{bank.short}</span>
        </span>
        <span className={styles.chip}>Дебетовая</span>
      </div>

      <div className={styles.mid}>
        <span className={styles.contacts}>
          <span className={styles.chipIcon} aria-hidden="true" />
          <svg className={styles.nfc} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
            strokeLinecap="round" aria-hidden="true">
            <path d="M6 8a8 8 0 0 1 0 8M10 6a12 12 0 0 1 0 12M14 5a15 15 0 0 1 0 14" />
          </svg>
        </span>
        {ps && <span className={styles.ps}>{PS_LABEL[ps]}</span>}
      </div>

      <div className={`${styles.mask} mask`}>
        {account.last4 ? <>••••&nbsp;{account.last4}</> : '•••• ••••'}
      </div>

      {balance && (
        <div className={styles.balance}>
          <span className={styles.balanceLabel}>Текущий баланс</span>
          <b>{money(account.balance)}</b>
        </div>
      )}

      <div className={styles.foot}>
        <span className={styles.holder}>{holder ?? ''}</span>
        <span className={styles.kindLabel}>
          {account.kind === 'card' ? '' : account.kind === 'savings' ? 'Накопительный' : 'Наличные'}
        </span>
      </div>
    </div>
  )
}

/** Плашка банка для списков: цвет банка + его буква. */
export function BankMark({ account, size = 34 }: { account: Account; size?: number }) {
  const bank = bankOf(account)
  return (
    <span className={styles.bankRowMark} aria-hidden="true"
      style={{ width: size, height: size, background: bank.markBg, color: bank.markInk, fontSize: Math.round(size * 0.4) }}>
      {bank.mark}
    </span>
  )
}
