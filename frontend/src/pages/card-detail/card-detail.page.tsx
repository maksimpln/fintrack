import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Page } from '../../components/layout/Page'
import { Button } from '../../components/ui/Button'
import { Card, CardHead } from '../../components/ui/primitives'
import { Skeleton, ErrorState } from '../../components/ui/states'
import { Icon } from '../../components/ui/Icon'
import { accountsApi } from '../../api/accounts.api'
import { operationsApi } from '../../api/operations.api'
import { useToast } from '../../contexts/toast-context'
import { money } from '../../services/money'
import { ruDate } from '../../services/date'
import type { Account, OperationWithRefs } from '../../interfaces/domain'
import styles from './card-detail.module.css'
import { CategoryTile } from '../../components/ui/CategoryTile'
import { BankCard } from '../../components/ui/BankCard'
import { holderName } from '../../services/card-holder'
import { useAuth } from '../../contexts/auth-context'

const PREVIEW = 5

export function CardDetailPage() {
  const { user } = useAuth()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { push } = useToast()
  const [account, setAccount] = useState<Account | null>(null)
  const [ops, setOps] = useState<OperationWithRefs[]>([])
  const [status, setStatus] = useState<'loading' | 'error' | 'missing' | 'success'>('loading')
  const [freezing, setFreezing] = useState(false)
  const [expanded, setExpanded] = useState(false)

  function load() {
    setStatus('loading')
    Promise.all([accountsApi.list(), operationsApi.list({ limit: 40 })]).then(([accs, list]) => {
      if (!accs) { setStatus('error'); return }
      const found = accs.find(a => a.id === id) ?? null
      setAccount(found)
      if (list) setOps(list.items.filter(o => o.accountId === id))
      setStatus(found ? 'success' : 'missing')
    })
  }

  useEffect(load, [id])

  async function freeze() {
    if (!id) return
    setFreezing(true)
    const ok = await accountsApi.toggleFreeze(id)
    setFreezing(false)
    if (ok) {
      setAccount(prev => prev ? { ...prev, isFrozen: !prev.isFrozen } : prev)
      push(account?.isFrozen ? 'Карта разблокирована' : 'Карта заблокирована', 'success')
    } else push('Не удалось изменить статус', 'error')
  }

  const visibleOps = expanded || ops.length <= PREVIEW ? ops : ops.slice(0, PREVIEW)
  const hiddenCount = Math.max(0, ops.length - PREVIEW)

  return (
    <Page
      rail={
        <>
          <Card className="enter enter-3">
            <CardHead title="Лимиты и условия" />
            <div className={styles.kv}>
              <div className={styles.kvRow}><span className={styles.kvLabel}>Обслуживание</span><span className={styles.kvValue}>0 ₽</span></div>
              <div className={styles.kvRow}><span className={styles.kvLabel}>Снятие наличных</span><span className={styles.kvValue}>до 100 000 ₽</span></div>
              <div className={styles.kvRow}><span className={styles.kvLabel}>Кэшбэк</span><span className={styles.kvValue}>до 5%</span></div>
              <div className={styles.kvRow}><span className={styles.kvLabel}>Срок действия</span><span className={styles.kvValue}>12/27</span></div>
            </div>
          </Card>

          <Card className="enter enter-4">
            <CardHead title="Действия" />
            <div className={styles.actions}>
              <Button block icon={<Icon name="plus" size={15} />} onClick={() => navigate('/app/transfers')}>
                Пополнить
              </Button>
              <Button block icon={<Icon name="swap" size={15} />} onClick={() => navigate('/app/transfers')}>
                Перевести
              </Button>
              <Button block icon={<Icon name="download" size={15} />}>
                Выписка за месяц
              </Button>
              <Button
                variant="danger"
                block
                icon={<Icon name="close" size={15} />}
                onClick={freeze}
                disabled={freezing}
              >
                {freezing ? 'Обработка…' : account?.isFrozen ? 'Разблокировать карту' : 'Заблокировать карту'}
              </Button>
            </div>
          </Card>
        </>
      }
    >
      <div className={styles.page}>
        <div className={`${styles.back} enter`}>
          <Link to="/app/accounts" className={styles.backLink}>
            <Icon name="chev" size={14} style={{ transform: 'rotate(180deg)' }} /> К счетам и картам
          </Link>
        </div>

        {status === 'loading' && <Card className="enter"><Skeleton rows={2} height={120} /></Card>}
        {status === 'error' && (
          <Card className="enter"><ErrorState message="Счёт не загрузился." onRetry={load} /></Card>
        )}
        {status === 'missing' && (
          <Card className="enter">
            <div className={styles.empty}>
              <Icon name="card" size={22} className={styles.emptyIcon} />
              <span>Счёт не найден. Возможно, карта закрыта или ссылка устарела.</span>
            </div>
          </Card>
        )}

        {status === 'success' && account && (
          <div className={styles.grid}>
            <div className={`${styles.bankWrap} lift enter enter-1`}>
              <BankCard account={account} size="lg" balance holder={holderName(user?.name)} />
            </div>

            <Card className={`${styles.cardFlex} lift enter enter-2`}>
              <CardHead title="Последние операции по карте" action="Все" to="/app/operations" />
              <div className={styles.listBody}>
                {ops.length === 0 && (
                  <div className={styles.empty}>
                    <Icon name="wallet" size={22} className={styles.emptyIcon} />
                    <span>Операций по этой карте пока нет.</span>
                  </div>
                )}
                {ops.length > 0 && (
                  <div className={styles.ops}>
                    {visibleOps.map(op => (
                      <Link key={op.id} to={`/app/operations/${op.id}`} className={styles.opRow}>
                        <CategoryTile name={op.category?.name ?? 'Прочее'} icon={op.category?.icon} size={38} />
                        <div className={styles.opText}>
                          <div className={styles.opName}>{op.merchant}</div>
                          <div className={styles.opSub}>{op.category?.name ?? 'Без категории'} · {ruDate(op.occurredAt)}</div>
                        </div>
                        <div className={`${styles.opAmount} ${op.kind === 'expense' ? styles.negative : ''}`}>
                          {money(op.kind === 'expense' ? -op.amount : op.amount, op.kind === 'income')}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                {hiddenCount > 0 && !expanded && (
                  <div className={styles.showMore}>
                    <Button variant="ghost" block onClick={() => setExpanded(true)}>
                      Показать ещё {hiddenCount}
                    </Button>
                  </div>
                )}
                {expanded && (
                  <div className={styles.showMore}>
                    <Button variant="ghost" block onClick={() => setExpanded(false)}>
                      Свернуть
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </Page>
  )
}
