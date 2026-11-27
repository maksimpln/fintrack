import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Stack } from '../../components/layout/Page'
import { Button } from '../../components/ui/Button'
import { Card, CardHead, Progress } from '../../components/ui/primitives'
import { Skeleton, EmptyState, ErrorState } from '../../components/ui/states'
import { Icon } from '../../components/ui/Icon'
import { useAuth } from '../../contexts/auth-context'
import { accountsApi } from '../../api/accounts.api'
import { operationsApi } from '../../api/operations.api'
import { money, percent } from '../../services/money'
import { accountHint, accountKindLabel } from '../../services/account-tone'
import { BankCard, BankMark } from '../../components/ui/BankCard'
import { plural } from '../../services/plural'
import { ruDate } from '../../services/date'
import type { Account, OperationWithRefs } from '../../interfaces/domain'
import { holderName } from '../../services/card-holder'
import shared from '../pages.module.css'
import styles from './accounts.module.css'
import { CategoryTile } from '../../components/ui/CategoryTile'

export function AccountsPage() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState<Account[] | null>(null)
  const [ops, setOps] = useState<OperationWithRefs[]>([])
  const [failed, setFailed] = useState(false)

  function load() {
    setFailed(false)
    setAccounts(null)
    Promise.all([accountsApi.list(), operationsApi.list({ limit: 3 })]).then(([a, l]) => {
      if (!a) { setFailed(true); return }
      setAccounts(a)
      if (l) setOps(l.items)
    })
  }

  useEffect(load, [])

  const total = (accounts ?? []).reduce((s, a) => s + a.balance, 0)
  const cards = (accounts ?? []).filter(a => a.kind === 'card')
  const rest = (accounts ?? []).filter(a => a.kind !== 'card')
  const savings = rest.reduce((s, a) => s + a.balance, 0)

  return (
    <Page
      rail={
        <>
          <Card>
            <CardHead title="Структура средств" />
            <div className={shared.stack}>
              <div>
                <div className={styles.structHead}><span>Карты</span><b>{money(cards.reduce((s, a) => s + a.balance, 0))}</b></div>
                <Progress value={percent(cards.reduce((s, a) => s + a.balance, 0), total)} tone="accent" />
              </div>
              <div>
                <div className={styles.structHead}><span>Накопительные счета</span><b>{money(savings)}</b></div>
                <Progress value={percent(savings, total)} tone="ink" />
              </div>
              <div>
                <div className={styles.structHead}><span>Наличные</span><b>{money(2185000)}</b></div>
                <Progress value={percent(2185000, total)} tone="warning" />
              </div>
            </div>
          </Card>
          <Card>
            <CardHead title="Валюты" />
            <div className={shared.kv}>
              <div className={shared.kvRow}><span className={shared.kvLabel}>USD · доллар</span><span className={shared.kvValue}>92,4 ₽</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>EUR · евро</span><span className={shared.kvValue}>99,8 ₽</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>CNY · юань</span><span className={shared.kvValue}>12,7 ₽</span></div>
            </div>
          </Card>
        </>
      }
    >
      <Stack gap={20}>
        <div className={shared.hero}>
          <div className={shared.heroTop}>
            <div>
              <div className="label">Всего на счетах · {accounts?.length ?? 0} {plural(accounts?.length ?? 0, ['счёт', 'счёта', 'счетов'])}</div>
              <div className={shared.heroSum}>{accounts ? money(total) : '— — —'}</div>
            </div>
            <div className={shared.heroActions}>
              <Button icon={<Icon name="plus" size={16} />}>Пополнить</Button>
              <Button variant="primary" icon={<Icon name="swap" size={16} />}>Перевод</Button>
            </div>
          </div>
        </div>

        {failed && <Card><ErrorState message="Счета не загрузились." onRetry={load} /></Card>}
        {!accounts && !failed && <Card><Skeleton rows={2} height={96} /></Card>}
        {accounts?.length === 0 && (
          <Card>
            <EmptyState icon="card" title="Счетов пока нет"
              text="Добавьте карту или счёт, чтобы учитывать операции." action="Добавить счёт" />
          </Card>
        )}

        <div className={styles.split}>
          <div className={styles.cards}>
            {cards[0] && (
              <>
                <Link to={`/app/accounts/${cards[0].id}`} className={styles.cardLink}
                  aria-label={`Карта ${cards[0].name}`}>
                  <BankCard account={cards[0]} size="md" holder={holderName(user?.name)} />
                </Link>
                <div className={styles.cardMeta}>
                  <span className="label">Текущий баланс</span>
                  <b>{money(cards[0].balance)}</b>
                  <span className={styles.cardNote}>
                    {accountKindLabel(cards[0])} · {cards[0].name}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className={styles.list}>
            {(accounts ?? []).filter(a => a.id !== cards[0]?.id).map(a => (
              <Link key={a.id} to={`/app/accounts/${a.id}`} className={styles.accRow}>
                <BankMark account={a} size={34} />
                <div className={styles.accText}>
                  <div className={styles.accName}>{a.name}</div>
                  <div className={styles.accSub}>{accountHint(a)}</div>
                </div>
                <b className="num">{money(a.balance)}</b>
                <Icon name="chev" size={16} />
              </Link>
            ))}
            <div className={styles.addAcc}>
              <Icon name="plus" size={16} /> Добавить счёт или карту
            </div>
          </div>
        </div>

        <Card>
          <CardHead title="Последние операции" action="Все операции" to="/app/operations" />
          {ops.map(op => (
            <div key={op.id} className={shared.listRow}>
              <CategoryTile name={op.category?.name ?? 'Прочее'} icon={op.category?.icon} size={38} />
              <div className={shared.listMain}>
                <div className={shared.listTitle}>{op.merchant}</div>
                <div className={shared.listSub}>{ruDate(op.occurredAt)} · {op.category?.name}</div>
              </div>
              <div className={`${shared.listAmount} ${op.kind === 'expense' ? shared.neg : ''}`}>
                {money(op.kind === 'expense' ? -op.amount : op.amount, op.kind === 'income')}
              </div>
            </div>
          ))}
        </Card>
      </Stack>
    </Page>
  )
}
