import { useEffect, useState } from 'react'
import { Page, Stack } from '../../components/layout/Page'
import { Card, CardHead } from '../../components/ui/primitives'
import { Skeleton, ErrorState, EmptyState } from '../../components/ui/states'
import { insightsApi } from '../../api/insights.api'
import { money, percent } from '../../services/money'
import { categoryPaint } from '../../services/category-colors'
import { plural } from '../../services/plural'
import type { Budget } from '../../interfaces/domain'
import shared from '../pages.module.css'
import styles from './budgets.module.css'

const NAMES: Record<string, string> = {
  c1: 'Супермаркеты', c2: 'Транспорт', c4: 'Здоровье',
  c5: 'Кафе и рестораны', c7: 'Дом и ЖКУ', c8: 'Развлечения',
}

export function BudgetsPage() {
  const [budget, setBudget] = useState<Budget | null>(null)
  const [months, setMonths] = useState<Array<{ label: string; expense: number }>>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  function load() {
    setLoading(true)
    setFailed(false)
    Promise.all([insightsApi.budget(), insightsApi.dynamics()]).then(([b, dyn]) => {
      if (!b) setFailed(true)
      setBudget(b)
      setMonths((dyn ?? []).map(d => ({ label: d.label, expense: d.expense })))
      setLoading(false)
    })
  }

  useEffect(load, [])

  if (loading) return <Page><Card><Skeleton rows={4} height={88} /></Card></Page>
  if (failed) return <Page><Card><ErrorState message="Бюджет не загрузился." onRetry={load} /></Card></Page>
  if (!budget) return <Page><Card><EmptyState icon="card" title="Бюджет не задан" text="Поставьте лимит на месяц, чтобы видеть прогресс." action="Настроить бюджет" /></Card></Page>
  if (budget.totalLimit === 0) {
    return (
      <Page>
        <Card>
          <EmptyState icon="chart" title="Бюджет на месяц не задан"
            text="Как только появится лимит, здесь будет прогресс по категориям." />
        </Card>
      </Page>
    )
  }

  const pct = percent(budget.totalSpent, budget.totalLimit)
  const left = Math.max(0, budget.totalLimit - budget.totalSpent)
  const monthName = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })
    .format(new Date(`${budget.period}-01T12:00:00`))
  const daysLeft = Math.max(
    1,
    Math.ceil((new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).getTime() - Date.now()) / 86_400_000),
  )
  const perDay = Math.round(left / daysLeft)
  const hot = [...budget.items].sort((a, b) => percent(b.spent, b.limit) - percent(a.spent, a.limit))[0]
  const hotPct = hot ? percent(hot.spent, hot.limit) : 0
  const hotName = hot?.category?.name ?? NAMES[hot?.categoryId ?? ''] ?? 'Категория'

  return (
    <Page
      rail={
        <>
          {hot && hotPct >= 80 && (
            <Card className={styles.warn}>
              <div className={styles.warnTitle}>{hotName} на пределе</div>
              <p className={styles.warnText}>
                Потрачено {money(hot.spent)} из {money(hot.limit)}.
                Осталось {money(Math.max(0, hot.limit - hot.spent))} — сократите траты в этой категории.
              </p>
            </Card>
          )}

          <Card>
            <CardHead title="Правила" action="Настройки" to="/app/settings" />
            <div className={shared.kv}>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Начало месяца</span><span className={shared.kvValue}>1 число</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Общий лимит</span><span className={shared.kvValue}>{money(budget.totalLimit)}</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Перенос остатка</span><span className={shared.kvValue}>Включён</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Уведомлять при</span><span className={shared.kvValue}>80% расхода</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Бюджеты по категориям</span><span className={shared.kvValue}>{budget.items.length} из 8</span></div>
            </div>
          </Card>
        </>
      }
    >
      <Stack gap={20}>
        <Card>
          <div className={styles.sumHead}>
            <div>
              <div className={styles.sumMonth}>{monthName}</div>
              <div className={styles.sumNote}>
                {money(budget.totalSpent)} из {money(budget.totalLimit)} · осталось {daysLeft} {plural(daysLeft, ['день', 'дня', 'дней'])}
              </div>
            </div>
            <div className={styles.sumRight}>
              <div className={styles.sumLeftLabel}>осталось {money(left)}</div>
              <div className={styles.sumPerDay}>в день можно тратить {money(perDay)}</div>
            </div>
          </div>

          <div className={styles.sumPctRow}>
            <b className={styles.sumPct}>{pct}%</b>
            <span className={styles.sumPctLabel}>использовано</span>
          </div>

          <div className={styles.track}>
            <div className={styles.trackFill} style={{ width: `${Math.min(100, pct)}%` }} />
          </div>
        </Card>

        {budget.items.length === 0 && (
          <Card>
            <EmptyState icon="chart" title="Лимиты по категориям не заданы"
              text="Бюджет месяца есть, но категории можно распределить точнее." />
          </Card>
        )}

        {budget.items.length > 0 && (
          <Card>
            <CardHead title="Лимиты по категориям" />
            <div className={styles.sub}>Категория на пределе выделена цветом</div>
            <div className={styles.limits}>
              {budget.items.map(item => {
                const name = item.category?.name ?? NAMES[item.categoryId] ?? 'Категория'
                const p = percent(item.spent, item.limit)
                const rawPct = item.limit ? Math.round((item.spent / item.limit) * 100) : 0
                const paint = categoryPaint(name)
                return (
                  <div key={item.categoryId} className={styles.limitRow}>
                    <span className={styles.limitName}>{name}</span>
                    <span className={styles.limitTrack}>
                      <span className={styles.limitFill}
                        style={{ width: `${Math.min(100, p)}%`, background: p >= 90 ? 'var(--accent)' : paint.color }} />
                    </span>
                    <span className={styles.limitMoney}>{money(item.spent)} / {money(item.limit)}</span>
                    <span className={styles.limitPct}>{rawPct}%</span>
                  </div>
                )
              })}
            </div>
          </Card>
        )}

        {months.length > 0 && (
          <Card>
            <CardHead title="Расходы по месяцам" action="Аналитика" to="/app/analytics" />
            <div className={styles.sub}>Сколько уходило за последние полгода</div>
            <div className={styles.months}>
              {months.map((m, i) => {
                const max = Math.max(...months.map(x => x.expense), 1)
                const last = i === months.length - 1
                return (
                  <div key={m.label} className={styles.month}>
                    <span className={styles.monthSum}>{new Intl.NumberFormat('ru-RU').format(Math.round(m.expense / 100))}</span>
                    <span className={styles.monthBar} style={{
                      height: `${Math.max(18, (m.expense / max) * 92)}px`,
                      backgroundColor: last ? 'var(--ink)' : 'var(--border)',
                    }} />
                    <span className={styles.monthLabel}>{m.label}</span>
                  </div>
                )
              })}
            </div>
          </Card>
        )}
      </Stack>
    </Page>
  )
}
