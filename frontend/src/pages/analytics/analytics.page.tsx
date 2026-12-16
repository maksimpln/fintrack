import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Page, Stack } from '../../components/layout/Page'
import { Card, CardHead, Chip, Progress } from '../../components/ui/primitives'
import { Skeleton, ErrorState, EmptyState } from '../../components/ui/states'
import { insightsApi } from '../../api/insights.api'
import { money, percent } from '../../services/money'
import { categoryPaint } from '../../services/category-colors'
import type { Summary } from '../../interfaces/domain'
import shared from '../pages.module.css'
import styles from './analytics.module.css'

type Month = { label: string; income: number; expense: number }
type Structure = Array<[string, number]>
type Point = [number, number]

/* Геометрия графиков задана в координатах viewBox — так SVG остаётся адаптивным без растяжения текста.
   Динамика — компактная линия, а не полотно: высота 220 и узкие внутренние отступы. */
const CHART = { w: 900, h: 220, l: 56, r: 16, t: 14, b: 12 }
const PLOT_W = CHART.w - CHART.l - CHART.r
const PLOT_H = CHART.h - CHART.t - CHART.b
const DONUT = { size: 220, r: 80, stroke: 18, gap: 2 }
const DONUT_C = 2 * Math.PI * DONUT.r
const SPARK = { w: 120, h: 36, pad: 4 }

const round = (v: number) => Math.round(v * 10) / 10

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

/** Копейки для оси: «364 тыс» вместо «364 450 ₽», чтобы подпись влезала в отступ. */
function axisMoney(kopecks: number): string {
  const rub = Math.round(kopecks / 100)
  return rub >= 1000 ? `${Math.round(rub / 1000)} тыс` : `${rub}`
}

/**
 * Монотонная кубическая интерполяция (Fritsch–Carlson): сглаживает ряд,
 * но не даёт кривой выбросов выше максимума и ниже нуля.
 */
function smoothPath(points: Point[]): string {
  const n = points.length
  if (n === 0) return ''
  if (n < 3) return points.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x)} ${round(y)}`).join(' ')

  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1][0] - points[i][0]
    slope[i] = dx[i] ? (points[i + 1][1] - points[i][1]) / dx[i] : 0
  }

  const m: number[] = new Array(n)
  m[0] = slope[0]
  m[n - 1] = slope[n - 2]
  for (let i = 1; i < n - 1; i++) {
    m[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2
  }
  for (let i = 0; i < n - 1; i++) {
    if (!slope[i]) { m[i] = 0; m[i + 1] = 0; continue }
    const a = m[i] / slope[i]
    const b = m[i + 1] / slope[i]
    const s = a * a + b * b
    if (s > 9) {
      const k = 3 / Math.sqrt(s)
      m[i] = k * a * slope[i]
      m[i + 1] = k * b * slope[i]
    }
  }

  let d = `M${round(points[0][0])} ${round(points[0][1])}`
  for (let i = 0; i < n - 1; i++) {
    const c1x = points[i][0] + dx[i] / 3
    const c1y = points[i][1] + (m[i] * dx[i]) / 3
    const c2x = points[i + 1][0] - dx[i] / 3
    const c2y = points[i + 1][1] - (m[i + 1] * dx[i]) / 3
    d += ` C${round(c1x)} ${round(c1y)} ${round(c2x)} ${round(c2y)} ${round(points[i + 1][0])} ${round(points[i + 1][1])}`
  }
  return d
}

/* Мини-спарклайн KPI: линия рисуется stroke-dashoffset'ом, заливка проявляется следом. */
function Sparkline({ values, id, stroke, fill }: {
  values: number[]; id: string; stroke: string; fill: string
}) {
  const series = values.length > 1 ? values : [0, 0]
  const max = Math.max(1, ...series)
  const step = (SPARK.w - SPARK.pad * 2) / (series.length - 1)
  const points: Point[] = series.map((v, i) => [
    SPARK.pad + step * i,
    SPARK.h - SPARK.pad - (v / max) * (SPARK.h - SPARK.pad * 2),
  ])
  const line = smoothPath(points)
  const area = `${line} L${points[points.length - 1][0]} ${SPARK.h} L${points[0][0]} ${SPARK.h} Z`

  return (
    <svg className={styles.spark} width={SPARK.w} height={SPARK.h} viewBox="0 0 120 36"
      aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fill} stopOpacity="1" />
          <stop offset="100%" stopColor={fill} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className={styles.sparkArea} d={area} fill={`url(#${id})`} />
      <path className={styles.sparkLine} d={line} pathLength={1} fill="none" stroke={stroke}
        strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AnalyticsPage() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [structure, setStructure] = useState<Structure>([])
  const [months, setMonths] = useState<Month[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  function load() {
    setLoading(true)
    setFailed(false)
    Promise.all([insightsApi.summary(), insightsApi.byCategory(), insightsApi.dynamics()]).then(
      ([s, byCat, dyn]) => {
        if (!s || !byCat || !dyn) { setFailed(true); setLoading(false); return }
        setSummary(s)
        // В легенду берём верхние категории, остальное — одной строкой, чтобы список не разрастался.
        const top = byCat.slice(0, 6)
        const rest = byCat.slice(6)
        const restSum = rest.reduce((acc, c) => acc + c.amount, 0)
        setStructure([...top.map(c => [c.name, c.amount] as [string, number]),
          ...(restSum > 0 ? [['Прочее', restSum] as [string, number]] : [])])
        setMonths(dyn)
        setLoading(false)
      },
    )
  }

  useEffect(load, [])

  if (loading) return <Page><Card><Skeleton rows={4} height={90} /></Card></Page>
  if (failed || !summary) return <Page><Card><ErrorState message="Аналитика не загрузилась." onRetry={load} /></Card></Page>

  const prev = months[months.length - 2]
  const cur = months[months.length - 1]
  const delta = (now: number, before: number) => {
    if (!before) return null
    return Math.round(((now - before) / before) * 100)
  }
  const expenseDelta = delta(cur?.expense ?? 0, prev?.expense ?? 0)
  const incomeDelta = delta(cur?.income ?? 0, prev?.income ?? 0)
  const topCat = structure[0]
  const monthName = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(new Date())
  const saved = Math.max(0, summary.incomes - summary.expenses)
  const savingRate = Math.round((saved / Math.max(1, summary.incomes)) * 100)
  const hasDynamics = months.some(m => m.income > 0 || m.expense > 0)
  const avgPerDay = summary.avgPerDay ?? Math.round(summary.expenses / Math.max(1, new Date().getDate()))

  /* --- график динамики --- */
  const maxValue = Math.max(1, ...months.flatMap(m => [m.income, m.expense]))
  const xOf = (i: number) => (months.length > 1
    ? CHART.l + (i * PLOT_W) / (months.length - 1)
    : CHART.l + PLOT_W / 2)
  const yOf = (v: number) => CHART.t + PLOT_H - (v / maxValue) * PLOT_H
  const baseline = CHART.t + PLOT_H
  const expensePts: Point[] = months.map((m, i) => [xOf(i), yOf(m.expense)])
  const incomePts: Point[] = months.map((m, i) => [xOf(i), yOf(m.income)])
  const expenseLine = smoothPath(expensePts)
  const incomeLine = smoothPath(incomePts)
  /* сетка — 4 линии на треть высоты; подписи только на трёх уровнях, чтобы ось не шумела */
  const gridLines = [0, 1 / 3, 2 / 3, 1].map(k => CHART.t + PLOT_H * k)
  const axisTicks = [
    { value: maxValue, y: CHART.t },
    { value: maxValue / 2, y: CHART.t + PLOT_H / 2 },
    { value: 0, y: baseline },
  ]

  /* --- donut --- */
  const total = structure.reduce((acc, [, sum]) => acc + sum, 0)
  /* by-category отдаёт только операции с категорией — остаток месяца подписываем, а не прячем */
  const uncategorized = Math.max(0, summary.expenses - total)
  let cursor = 0
  const segments = structure.map(([name, sum]) => {
    const len = total ? (sum / total) * DONUT_C : 0
    const segment = {
      name,
      sum,
      color: categoryPaint(name).color,
      drawn: Math.max(1, len - DONUT.gap),
      start: cursor + DONUT.gap / 2,
    }
    cursor += len
    return segment
  })

  return (
    <Page
      rail={
        <>
          <Card>
            <CardHead title="Период" />
            <div className={shared.chips}>
              {['Авг', 'Сен', 'Окт', 'Год'].map((p, i) => <Chip key={p} active={i === 2}>{p}</Chip>)}
              <Chip>Диапазон</Chip>
            </div>
            <div className={shared.kv} style={{ marginTop: 18 }}>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Средний расход в день</span><span className={shared.kvValue}>{money(avgPerDay)}</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Норма сбережений</span><span className={shared.kvValue}>{savingRate}%</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Самая дорогая категория</span><span className={shared.kvValue}>{structure[0]?.[0] ?? '—'}</span></div>
            </div>
          </Card>

          <Card>
            <CardHead title="Наблюдение" />
            <div style={{ display: 'flex', gap: 12 }}>
              <span className={styles.noteIcon}>↗</span>
              <div style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.55 }}>
                {expenseDelta === null
                  ? 'Нет данных за прошлый месяц для сравнения.'
                  : `Расходы ${expenseDelta <= 0 ? 'на ' + Math.abs(expenseDelta) + '% ниже' : 'на ' + expenseDelta + '% выше'} прошлого месяца.`}
                {' '}Больше всего уходит на «{topCat?.[0] ?? '—'}» — {money(topCat?.[1] ?? 0)}.
                Норма сбережений — {savingRate}%.
              </div>
            </div>
          </Card>
        </>
      }
    >
      <Stack gap={20}>
        {/* на мобильных период выбирается здесь, в макете — над карточками */}
        <div className={`${shared.chips} ${styles.mobileChips}`}>
          {['Авг', 'Сен', 'Окт', 'Год'].map((p, i) => <Chip key={p} active={i === 2}>{p}</Chip>)}
          <Chip>Диапазон</Chip>
        </div>

        <div className={`${shared.grid3} ${styles.kpiGrid}`}>
          <Card className={`${styles.kpiCard} enter enter-1`}>
            <div className="label">Расходы за {monthName}</div>
            <div className={styles.kpi}>{money(summary.expenses)}</div>
            <div className={styles.sparkRow}>
              <Sparkline id="sparkExpense" values={months.map(m => m.expense)}
                stroke="var(--ink)" fill="rgba(39, 39, 42, .16)" />
            </div>
            <div className={styles.delta}>
              {expenseDelta === null ? '— к прошлому месяцу' : `${expenseDelta > 0 ? '+' : '−'}${Math.abs(expenseDelta)}% к прошлому месяцу`}
            </div>
          </Card>

          <Card className={`${styles.kpiCard} enter enter-2`}>
            <div className="label">Доходы за {monthName}</div>
            <div className={styles.kpi}>{money(summary.incomes)}</div>
            <div className={styles.sparkRow}>
              <Sparkline id="sparkIncome" values={months.map(m => m.income)}
                stroke="var(--success)" fill="rgba(22, 163, 74, .16)" />
            </div>
            <div className={styles.delta}>
              {incomeDelta === null ? '— к прошлому месяцу' : `${incomeDelta > 0 ? '+' : '−'}${Math.abs(incomeDelta)}% к прошлому месяцу`}
            </div>
          </Card>

          <Card className={`${styles.kpiCard} enter enter-3`}>
            <div className="label">Отложено</div>
            <div className={styles.kpi}>{money(saved)}</div>
            <div className={styles.saving}>
              <Progress value={savingRate} height={10} tone="accent" />
              <div className={styles.savingNote}>
                Норма сбережений <b>{savingRate}%</b>
              </div>
            </div>
            <div className={styles.delta}>
              {saved > 0 ? `из ${money(summary.incomes)} дохода` : 'доходов не хватило'}
            </div>
          </Card>
        </div>

        <Card className={`${styles.cardHead} ${styles.chartCard} enter enter-4`}>
          <CardHead title="Динамика доходов и расходов" action="Все категории" to="/app/operations" />
          {!hasDynamics && (
            <EmptyState icon="chart" title="Динамики пока нет"
              text="Как только появятся операции, здесь появится график по месяцам." />
          )}
          {hasDynamics && (
            <>
              <div className={styles.legend}>
                <span><i style={{ background: 'var(--success)' }} /> Доходы</span>
                <span><i style={{ background: 'var(--ink)' }} /> Расходы</span>
                <span className={styles.axisHint}>масштаб 0 — {money(maxValue)}</span>
              </div>

              <div className={styles.chartWrap}>
                <svg className={styles.chart} viewBox={`0 0 ${CHART.w} ${CHART.h}`} width="100%"
                  role="img"
                  aria-label={`Динамика доходов и расходов по месяцам: ${months.map(m => cap(m.label)).join(', ')}`}>
                  {gridLines.map(y => (
                    <line key={y} className={styles.grid} x1={CHART.l} x2={CHART.w - CHART.r} y1={y} y2={y} />
                  ))}

                  {axisTicks.map(tick => (
                    <text key={tick.y} className={styles.axis} x={CHART.l - 10} y={tick.y} dy=".32em"
                      textAnchor="end">{axisMoney(tick.value)}</text>
                  ))}

                  {/* заливок нет: две заливки складывались в тёмную ступень и перекрывали сетку */}
                  <path className={styles.series} d={expenseLine} pathLength={1} stroke="var(--ink)" />
                  <path className={styles.series} d={incomeLine} pathLength={1} stroke="var(--success)" />

                  {months.map((m, i) => (
                    <g key={m.label}>
                      <circle className={styles.dot} cx={xOf(i)} cy={yOf(m.expense)} r={3}
                        stroke="var(--ink)" style={{ '--i': i } as CSSProperties} />
                      <circle className={styles.dot} cx={xOf(i)} cy={yOf(m.income)} r={3}
                        stroke="var(--success)" style={{ '--i': i, animationDelay: 'calc(var(--dur-chart) * .58 + var(--i) * 45ms)' } as CSSProperties} />
                    </g>
                  ))}
                </svg>

                <div className={styles.monthRow} aria-hidden="true">
                  {months.map((m, i) => (
                    <span key={m.label}
                      className={i === 0 ? styles.monthFirst : i === months.length - 1 ? styles.monthLast : undefined}
                      style={{ left: `${(xOf(i) / CHART.w) * 100}%` }}>{cap(m.label)}</span>
                  ))}
                </div>
              </div>
            </>
          )}
        </Card>

        <Card className={`${styles.cardHead} enter enter-5`}>
          <CardHead title="Структура расходов" action="Все категории" to="/app/operations" />
          {structure.length === 0 && (
            <EmptyState icon="chart" title="Расходов за период нет"
              text="Структура появится, когда будут списания по категориям." />
          )}
          {structure.length > 0 && (
            <div className={styles.structure}>
              <div className={styles.donutWrap}>
                <svg className={styles.donut} viewBox={`0 0 ${DONUT.size} ${DONUT.size}`}
                  role="img"
                  aria-label={`Структура расходов: ${structure.map(([name, sum]) => `${name} — ${percent(sum, total)}%`).join(', ')}`}>
                  <circle cx={DONUT.size / 2} cy={DONUT.size / 2} r={DONUT.r} fill="none"
                    stroke="var(--surface-3)" strokeWidth={DONUT.stroke} />
                  <g transform={`rotate(-90 ${DONUT.size / 2} ${DONUT.size / 2})`}>
                    {segments.map((s, i) => (
                      <circle key={s.name} className={styles.segment}
                        cx={DONUT.size / 2} cy={DONUT.size / 2} r={DONUT.r} fill="none"
                        stroke={s.color} strokeWidth={DONUT.stroke}
                        style={{
                          '--i': i,
                          '--len': `${Math.round(s.drawn * 100) / 100}px`,
                          '--c': `${Math.round(DONUT_C * 100) / 100}px`,
                          '--start': `${Math.round(s.start * 100) / 100}px`,
                        } as CSSProperties} />
                    ))}
                  </g>
                </svg>
                <div className={styles.donutCenter}>
                  <b>{money(total)}</b>
                  <span>расходы</span>
                  {uncategorized > 0 && <i>из {money(summary.expenses)}</i>}
                </div>
              </div>

              <div className={styles.structList}>
                {structure.map(([name, sum]) => (
                  <div key={name} className={styles.structRow}>
                    <i className={styles.structDot} style={{ background: categoryPaint(name).color }} />
                    <span className={styles.structName}>{name}</span>
                    <span className={styles.structSum}>{money(sum)}</span>
                    <span className={styles.structPct}>{percent(sum, total)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </Stack>
    </Page>
  )
}
