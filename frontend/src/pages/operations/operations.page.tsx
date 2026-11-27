import { useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Page, Stack } from '../../components/layout/Page'
import { Button } from '../../components/ui/Button'
import { Card, CardHead, Chip, Progress } from '../../components/ui/primitives'
import { Skeleton, EmptyState, ErrorState } from '../../components/ui/states'
import { Icon } from '../../components/ui/Icon'
import { operationsApi } from '../../api/operations.api'
import { insightsApi } from '../../api/insights.api'
import { useFilters } from '../../contexts/filters-context'
import { money, percent } from '../../services/money'
import { ruDate } from '../../services/date'
import type { OperationWithRefs, Summary } from '../../interfaces/domain'
import styles from './operations.module.css'
import { CategoryTile } from '../../components/ui/CategoryTile'

type Status = 'loading' | 'error' | 'empty' | 'success'

const chipName = (offset: number) =>
  new Intl.DateTimeFormat('ru-RU', { month: 'long' })
    .format(new Date(new Date().getFullYear(), new Date().getMonth() + offset, 1))

export function OperationsPage() {
  const navigate = useNavigate()
  const loc = useLocation()
  const { search, setSearch, period, setPeriod } = useFilters()
  const [status, setStatus] = useState<Status>('loading')
  const [ops, setOps] = useState<OperationWithRefs[]>([])
  const [allOps, setAllOps] = useState<OperationWithRefs[]>([])
  const [total, setTotal] = useState(0)
  const [summary, setSummary] = useState<Summary | null>(null)
  const [term, setTerm] = useState(search)

  // Период превращаем в границы дат: их понимает и список, и итоги.
  const range = useMemo(() => {
    const now = new Date()
    const startOf = (offset: number) => new Date(now.getFullYear(), now.getMonth() + offset, 1)
    if (period === 'prev') {
      return { from: startOf(-1).toISOString(), to: new Date(startOf(0).getTime() - 1).toISOString() }
    }
    if (period === 'prev2') {
      return { from: startOf(-2).toISOString(), to: new Date(startOf(-1).getTime() - 1).toISOString() }
    }
    return { from: startOf(0).toISOString() }
  }, [period])

  const monthName = useMemo(
    () => new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(new Date(range.from)),
    [range.from],
  )

  useEffect(() => {
    const t = setTimeout(() => setSearch(term), 300)
    return () => clearTimeout(t)
  }, [term, setSearch])

  function load() {
    setStatus('loading')
    Promise.all([
      operationsApi.list({ search, limit: 20, ...range }),
      insightsApi.summary(range),
      operationsApi.list({ limit: 200, ...range }),
    ]).then(([list, sum, all]) => {
      if (!list || !sum || !all) { setStatus('error'); return }
      setOps(list.items); setTotal(list.total); setSummary(sum); setAllOps(all.items)
      setStatus(list.items.length ? 'success' : 'empty')
    })
  }

  useEffect(load, [search, period, range, loc.key])

  const topCategories = useMemo(() => {
    const acc = new Map<string, number>()
    allOps.filter(o => o.kind === 'expense').forEach(o => {
      const key = o.category?.name ?? 'Без категории'
      acc.set(key, (acc.get(key) ?? 0) + o.amount)
    })
    return [...acc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
  }, [allOps])

  return (
    <Page
      rail={
        <>
          <Card>
            <CardHead title={`Итоги · ${monthName}`} />
            {summary ? (
              <>
                <div className={styles.sumLabel}>Расходы</div>
                <div className={styles.sumValue}>{money(summary.expenses)}</div>
                <Progress value={percent(summary.expenses, Math.max(summary.incomes, summary.expenses))} tone="ink" />
                <div className={styles.sumLabel} style={{ marginTop: 18 }}>Доходы</div>
                <div className={`${styles.sumValue} ${styles.sumAccent}`}>{money(summary.incomes)}</div>
                <Progress value={percent(summary.incomes, summary.incomes)} tone="accent" />
                <div className={styles.kv}><span>Баланс месяца</span><b>{money(summary.balance, true)}</b></div>
                <div className={styles.kv}><span>Средний расход в день</span><b>{money(summary.avgPerDay)}</b></div>
              </>
            ) : <Skeleton rows={3} height={40} />}
          </Card>

          <Card>
            <CardHead title="Топ категорий" />
            <div className={styles.miniBars}>
              {topCategories.map(([name, sum], i) => (
                <div key={name}>
                  <div className={styles.miniHead}>
                    <span className={styles.miniName}>{name}</span>
                    <span className={styles.miniPct}>{money(sum)}</span>
                  </div>
                  <Progress value={percent(sum, topCategories[0][1])}
                    tone={i === 0 ? 'accent' : i === 1 ? 'muted' : 'warning'} />
                </div>
              ))}
            </div>
          </Card>
        </>
      }
    >
      <Card>
        <div className={styles.head}>
          <div>
            <h2 className={styles.title}>Все операции</h2>
            <div className={styles.counter}>{total} операции за {monthName} {new Date(range.from).getFullYear()}</div>
          </div>
          <div className={styles.headActions}>
            <Button size="sm" icon={<Icon name="download" size={15} />}>Экспорт</Button>
            <Button size="sm" icon={<Icon name="filter" size={15} />}>Фильтры</Button>
            <Button size="sm" variant="accent" icon={<Icon name="plus" size={15} />}
              onClick={() => navigate('/app/operations/new')}>Добавить</Button>
          </div>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Icon name="search" size={17} />
            <input value={term} onChange={e => setTerm(e.target.value)}
              placeholder="Поиск по названию, сумме, категории" aria-label="Поиск по операциям" />
          </div>
          <div className={styles.chips}>
            <Chip active={period === 'month'} onClick={() => setPeriod('month')}>{chipName(0)}</Chip>
            <Chip active={period === 'prev'} onClick={() => setPeriod('prev')}>{chipName(-1)}</Chip>
            <Chip active={period === 'prev2'} onClick={() => setPeriod('prev2')}>{chipName(-2)}</Chip>
            <Chip active={period === 'custom'} onClick={() => setPeriod('custom')}>Диапазон</Chip>
          </div>
        </div>

        <div className={styles.tableHead} role="row">
          <span>Операция</span><span>Категория</span><span>Счёт</span>
          <span style={{ textAlign: 'right' }}>Сумма</span>
        </div>

        {status === 'loading' && <Skeleton rows={6} height={64} />}
        {status === 'error' && (
          <ErrorState message="Список операций не загрузился." onRetry={load} />
        )}
        {status === 'empty' && (
          <EmptyState icon="swap" title={search ? 'Ничего не найдено' : 'Операций пока нет'}
            text={search ? `По запросу «${search}» нет совпадений.` : `Добавьте первую операцию за ${monthName}.`}
            action="Добавить операцию" onAction={() => navigate('/app/operations/new')} />
        )}

        {status === 'success' && (
          <div role="table">
            {ops.map(op => (
              <button key={op.id} className={styles.row} role="row"
                onClick={() => navigate(`/app/operations/${op.id}`)} data-testid={`op-row-${op.id}`}>
                <span className={styles.cellMain}>
                  <CategoryTile name={op.category?.name ?? 'Прочее'} icon={op.category?.icon} size={38} />
                  <span>
                    <span className={styles.opName}>{op.merchant}</span>
                    <span className={styles.opTime}>{ruDate(op.occurredAt)}</span>
                  </span>
                </span>
                <span className={styles.cell}>{op.category?.name ?? 'Без категории'}</span>
                <span className={styles.cell}>{op.account?.name ?? '—'}</span>
                <span className={`${styles.amount} num ${op.kind === 'expense' ? styles.neg : ''}`}>
                  {money(op.kind === 'expense' ? -op.amount : op.amount, op.kind === 'income')}
                </span>
              </button>
            ))}
          </div>
        )}
      </Card>

      <Stack gap={0}><Outlet /></Stack>
    </Page>
  )
}
