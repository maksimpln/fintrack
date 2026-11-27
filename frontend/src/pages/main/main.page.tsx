import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Page } from '../../components/layout/Page'
import { Card, CardHead, Progress } from '../../components/ui/primitives'
import { Skeleton, EmptyState, ErrorState } from '../../components/ui/states'
import { Icon } from '../../components/ui/Icon'
import { ChartBackdrop } from '../../components/ui/ChartBackdrop'
import { AccountBadge } from '../../components/ui/AccountBadge'
import { CategoryTile } from '../../components/ui/CategoryTile'
import { accountsApi } from '../../api/accounts.api'
import { operationsApi } from '../../api/operations.api'
import { insightsApi } from '../../api/insights.api'
import { money } from '../../services/money'
import { accountHint } from '../../services/account-tone'
import { categoryPaint } from '../../services/category-colors'
import { plural } from '../../services/plural'
import { percent } from '../../services/money'
import { ruDate } from '../../services/date'
import type { Account, Cashback, Goal, OperationWithRefs, Summary } from '../../interfaces/domain'
import styles from './main.module.css'

type Status = 'loading' | 'error' | 'empty' | 'success'

const QUICK = [
  { label: 'Перевод', icon: 'swap', to: '/app/transfers' },
  { label: 'Пополнить', icon: 'plus', to: '/app/transfers' },
  { label: 'Платежи', icon: 'card', to: '/app/subscriptions' },
  { label: 'Ещё', icon: 'dots', to: '/app/settings' },
] as const

/** ЧЧ:ММ для подписи «обновлено в …» */
function clock(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(date)
}

export function MainPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<Status>('loading')
  const [accounts, setAccounts] = useState<Account[]>([])
  const [ops, setOps] = useState<OperationWithRefs[]>([])
  const [opsTotal, setOpsTotal] = useState(0)
  const [opsLimit, setOpsLimit] = useState(5)
  const [showAllAccounts, setShowAllAccounts] = useState(false)
  const [goals, setGoals] = useState<Goal[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [cashback, setCashback] = useState<Cashback | null>(null)
  const [byCat, setByCat] = useState<Array<{ name: string; amount: number }>>([])
  const [dyn, setDyn] = useState<Array<{ label: string; income: number; expense: number }>>([])
  const [updatedAt, setUpdatedAt] = useState(() => clock(new Date()))

  const now = new Date()
  const monthLabel = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(now)

  async function load(limit = 5) {
    setStatus('loading')
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)
    const [acc, list, bud, gl, sum, cb, , dynList, cats] = await Promise.all([
      accountsApi.list(), operationsApi.list({ limit }), insightsApi.budget(),
      insightsApi.goals(), insightsApi.summary(), insightsApi.cashback(),
      insightsApi.summary({ from: prevStart.toISOString(), to: prevEnd.toISOString() }),
      insightsApi.dynamics(), insightsApi.byCategory(),
    ])
    if (!acc || !list || !bud || !gl || !sum) { setStatus('error'); return }
    setAccounts(acc)
    setOps(list.items)
    setOpsTotal(list.total)
    setGoals(gl)
    setSummary(sum)
    setCashback(cb)
    setByCat(cats ?? [])
    setDyn(dynList ?? [])
    setUpdatedAt(clock(new Date()))
    setStatus(list.items.length ? 'success' : 'empty')
  }

  useEffect(() => { void load() }, [])
  useEffect(() => { if (opsLimit !== 5) void load(opsLimit) }, [opsLimit])

  const total = accounts.reduce((s, a) => s + a.balance, 0)
  const visibleAccounts = showAllAccounts ? accounts : accounts.slice(0, 4)
  /* Спарклайн — чистый поток месяца (доходы минус расходы), самая свежая точка справа. */
  const spark = dyn.map(d => d.income - d.expense)

  return (
    <Page
      rail={
        <>
          <Card className={`${styles.railCard} lift enter enter-3`}>
            <CardHead title="Куда ушли деньги" action="Аналитика" to="/app/analytics" />
            {byCat.length === 0 && (
              <div className={styles.railEmpty}>Пока нет расходов за этот месяц.</div>
            )}
            <div className={styles.catList}>
              {byCat.slice(0, 5).map(c => (
                <Link key={c.name} to="/app/analytics" className={styles.catRow}>
                  <span className={styles.catDot} style={{ background: categoryPaint(c.name).color }} />
                  <span className={styles.catName}>{c.name}</span>
                  <span className={styles.catAmount}>{money(c.amount)}</span>
                  <span className={styles.catPct}>
                    {summary && summary.expenses > 0 ? Math.round((c.amount / summary.expenses) * 100) : 0}%
                  </span>
                </Link>
              ))}
            </div>
          </Card>

          <Card className={`${styles.railCard} lift enter enter-4`}>
            <CardHead title="Цели" action="Все цели" to="/app/goals" />
            {goals.length === 0 && (
              <div className={styles.railEmpty}>Целей пока нет — их можно добавить на экране «Цели».</div>
            )}
            <div className={styles.miniBars}>
              {goals.slice(0, 2).map(g => (
                <div key={g.id}>
                  <div className={styles.miniHead}>
                    <span className={styles.miniName}>{g.name}</span>
                    <span className={styles.miniPct}>{percent(g.saved, g.target)}%</span>
                  </div>
                  <Progress value={percent(g.saved, g.target)} tone={g.tone === 'ink' ? 'ink' : 'accent'} />
                  <div className={styles.miniNote}>{money(g.saved)} из {money(g.target)}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card className={`${styles.railCard} ${styles.cash} lift enter enter-4`}>
            <div className={styles.cashTop}>
              <span className="label">Кэшбэк · {monthLabel}</span>
            </div>
            <div className={styles.cashSum}>{money(cashback?.total ?? 0)}</div>
            <div className={styles.cashNote}>
              ≈ {new Intl.NumberFormat('ru-RU').format(cashback?.points ?? 0)} баллов · 1 балл = 0,1 ₽
            </div>
          </Card>
        </>
      }
    >
      {status === 'error' ? (
        <Card className="enter enter-1">
          <ErrorState message="Проверьте соединение и попробуйте снова." onRetry={() => void load()} />
        </Card>
      ) : (
        <div className={styles.mainStack}>
          <section className={`${styles.hero} enter`}>
            <div className={styles.heroChart} aria-hidden="true">
              <ChartBackdrop />
            </div>

            <div className={styles.heroContent}>
              <div className={styles.heroMain}>
                <div className={styles.heroLabel}>
                  Общий баланс · {accounts.length} {plural(accounts.length, ['счёт', 'счёта', 'счетов'])}
                </div>
                <div className={`${styles.heroSum} num`}>
                  {status === 'loading' ? '— — —' : money(total)}
                </div>
                <div className={styles.heroFlow}>
                  <span className={styles.flowIn}>
                    + {summary ? money(summary.incomes) : '—'} доходы
                  </span>
                  <span className={styles.flowOut}>
                    − {summary ? money(summary.expenses) : '—'} расходы
                  </span>
                </div>
                <div className={styles.heroNote}>
                  Карты и счета · валюта ₽ · обновлено в {updatedAt}
                </div>
                {spark.length > 1 && (
                  <div className={styles.heroSpark} aria-hidden="true">
                    <Sparkline values={spark} />
                  </div>
                )}
              </div>

              <nav className={styles.actionsGrid} aria-label="Быстрые действия">
                {QUICK.map(q => (
                  <Link key={q.label} to={q.to} className={styles.actionItem} data-testid={`quick-${q.label}`}>
                    <Icon name={q.icon} size={20} />
                    <span>{q.label}</span>
                  </Link>
                ))}
              </nav>
            </div>
          </section>

          <section className={styles.deck}>
            <Card className={`${styles.cardFlex} lift enter enter-2`}>
              <CardHead title="Счета и карты" action="Все счета" to="/app/accounts" />
              <div className={styles.list}>
                {status === 'loading' && <Skeleton rows={4} height={64} />}
                {status !== 'loading' && accounts.length === 0 && (
                  <EmptyState icon="card" title="Нет счетов"
                    text="Добавьте первый счёт или карту — и здесь появится список."
                    action="Добавить счёт" onAction={() => navigate('/app/accounts/new')} />
                )}
                {status !== 'loading' && accounts.length > 0 && visibleAccounts.map(a => (
                  <Link key={a.id} to={`/app/accounts/${a.id}`} className={`dataRow ${styles.accountRow}`}>
                    <span className={styles.rowIcon}>
                      <AccountBadge account={a} size={40} />
                    </span>
                    <span className={styles.rowText}>
                      <span className={styles.rowName}>{a.name}</span>
                      <span className={styles.rowSub}>{accountHint(a)}</span>
                    </span>
                    <span className={`${styles.rowAmount} num`}>{money(a.balance)}</span>
                  </Link>
                ))}
                {accounts.length > 4 && (
                  <button
                    type="button"
                    className={`${styles.expandBtn} ${showAllAccounts ? styles.expandOpen : ''}`}
                    onClick={() => setShowAllAccounts(v => !v)}
                    aria-expanded={showAllAccounts}
                  >
                    {showAllAccounts ? 'Свернуть' : `Показать все ${accounts.length}`}
                    <Icon name="chev" size={14} className={styles.expandChev} />
                  </button>
                )}
              </div>
              <div className={styles.accountsFoot}>
                <span>Всего на счетах</span>
                <b className="num">{money(total)}</b>
              </div>
            </Card>

            <Card className={`${styles.cardFlex} lift enter enter-3`}>
              <CardHead title="Последние операции" action="Все операции" to="/app/operations" />
              <div className={styles.list}>
                {status === 'loading' && <Skeleton rows={5} height={64} />}
                {status === 'empty' && (
                  <EmptyState icon="swap" title="Пока нет операций"
                    text="Добавьте первую трату или доход — и здесь появится история."
                    action="Добавить операцию" onAction={() => navigate('/app/operations/new')} />
                )}
                {status === 'success' && ops.map(op => (
                  <Link key={op.id} to={`/app/operations/${op.id}`} className={`dataRow ${styles.opRow}`}>
                    <span className={styles.rowIcon}>
                      <CategoryTile name={op.category?.name ?? 'Прочее'} icon={op.category?.icon} size={38} />
                    </span>
                    <span className={styles.rowText}>
                      <span className={styles.rowName}>{op.merchant}</span>
                      <span className={styles.rowSub}>{op.category?.name ?? 'Без категории'} · {ruDate(op.occurredAt)}</span>
                    </span>
                    <span className={`${styles.opAmount} ${styles[`opAmount_${op.kind}`]} num`}>
                      {money(op.kind === 'expense' ? -op.amount : op.amount, op.kind === 'income')}
                    </span>
                  </Link>
                ))}
                {status === 'success' && opsTotal > ops.length && (
                  <button
                    type="button"
                    className={styles.expandBtn}
                    onClick={() => setOpsLimit(100)}
                  >
                    Показать ещё {opsTotal - ops.length}
                    <Icon name="chev" size={14} className={styles.expandChev} />
                  </button>
                )}
                {status === 'success' && opsTotal <= ops.length && ops.length > 5 && (
                  <button
                    type="button"
                    className={styles.expandBtn}
                    onClick={() => { setOpsLimit(5); void load(5) }}
                  >
                    Свернуть
                    <Icon name="chev" size={14} className={styles.expandChev} />
                  </button>
                )}
              </div>
            </Card>
          </section>
        </div>
      )}
    </Page>
  )
}

/**
 * Спарклайн потока: линия прорисовывается от начала к концу
 * (pathLength=1, поэтому dasharray/dashoffset считаются в единицах пути),
 * площадь под линией — тем же тоном с прозрачностью .14.
 */
function Sparkline({ values }: { values: number[] }) {
  const W = 120
  const H = 34
  const PAD = 3
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * W
    const y = H - PAD - ((v - min) / span) * (H - PAD * 2)
    return `${x.toFixed(2)} ${y.toFixed(2)}`
  })
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p}`).join(' ')
  const area = `${line} L${W} ${H} L0 ${H} Z`

  return (
    <svg className={styles.spark} viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className={styles.sparkArea} d={area} />
      <path className={styles.sparkLine} d={line} pathLength={1} />
    </svg>
  )
}
