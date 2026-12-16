import { accountInitial } from '../../services/account-tone'
import { bankOf } from '../../services/banks'
import type { Account } from '../../interfaces/domain'
import styles from './AccountBadge.module.css'

/**
 * Плашка счёта: буква на фоне банка. Цвет берётся из реестра банков,
 * поэтому плашка в списке и на пластиковой карте — одного цвета.
 */
export function AccountBadge({ account, size = 38 }: { account: Account; size?: number }) {
  const bank = bankOf(account)
  return (
    <span className={styles.badge}
      style={{
        width: size, height: size, fontSize: Math.round(size * 0.38),
        background: bank.markBg, color: bank.markInk,
      }}
      aria-hidden="true">
      {accountInitial(account)}
    </span>
  )
}
