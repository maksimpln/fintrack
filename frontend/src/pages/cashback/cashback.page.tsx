import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Page, Stack } from '../../components/layout/Page'
import { Card, CardHead } from '../../components/ui/primitives'
import { Skeleton, EmptyState, ErrorState } from '../../components/ui/states'
import { insightsApi } from '../../api/insights.api'
import { ruDate } from '../../services/date'
import { money } from '../../services/money'

const points = (n: number) => new Intl.NumberFormat('ru-RU').format(n)
import type { Cashback } from '../../interfaces/domain'
import shared from '../pages.module.css'
import styles from './cashback.module.css'
import { CategoryTile } from '../../components/ui/CategoryTile'
import { categoryIcon } from '../../services/category-colors'
import { DarkBackdrop } from '../../components/ui/DarkBackdrop'

const CATS = [
  { name: 'Супермаркеты', pct: 5 },
  { name: 'Кафе и рестораны', pct: 7 },
  { name: 'АЗС', pct: 3 },
  { name: 'Остальные покупки', pct: 1 },
]

/** В карточке истории — только последние покупки, как в макете. */
const RECENT = 5

/* Геометрия графика — в координатах viewBox: SVG тянется по ширине, а тексту не нужен ресайз. */
const CHART = { w: 900, h: 220, l: 72, r: 36, t: 30, b: 34 }
const PLOT_W = CHART.w - CHART.l - CHART.r
const PLOT_H = CHART.h - CHART.t - CHART.b
/** Четыре линии сетки: максимум, две промежуточные и ноль. */
const GRID = [0, 1, 2, 3].map(i => CHART.t + (PLOT_H * i) / 3)

const round = (v: number) => Math.round(v * 10) / 10
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

/** Подпись оси без валюты: «12 тыс» вместо «12 340 ₽», чтобы шкала влезала в отступ. */
function axisMoney(kopecks: number): string {
  const rub = Math.round(kopecks / 100)
  return rub >= 10000 ? `${Math.round(rub / 1000)} тыс` : new Intl.NumberFormat('ru-RU').format(rub)
}

export function CashbackPage() {
  const [cashback, setCashback] = useState<Cashback | null>(null)
  const [failed, setFailed] = useState(false)

  function load() {
    setFailed(false)
    setCashback(null)
    insightsApi.cashback().then(res => {
      if (!res) { setFailed(true); return }
      setCashback(res)
    })
  }

  useEffect(load, [])

  const entries = cashback?.entries ?? []
  const months = cashback?.months ?? []
  const current = months[months.length - 1]

  /* --- линейный график начислений --- */
  /* Максимум не бывает нулём: месяцы без начислений остаются на базовой линии, а не рвут линию. */
  const monthMax = Math.max(1, ...months.map(m => m.amount))
  const xOf = (i: number) => (months.length > 1
    ? CHART.l + (i * PLOT_W) / (months.length - 1)
    : CHART.l + PLOT_W / 2)
  const yOf = (v: number) => CHART.t + PLOT_H - (v / monthMax) * PLOT_H
  const line = months
    .map((m, i) => `${i ? 'L' : 'M'}${round(xOf(i))} ${round(yOf(m.amount))}`)
    .join(' ')
  const ticks = [
    { value: monthMax, y: CHART.t },
    { value: monthMax / 2, y: CHART.t + PLOT_H / 2 },
    { value: 0, y: CHART.t + PLOT_H },
  ]
  const lastMonth = months.length - 1
  /* Крайние подписи прижимаем к краям, чтобы не вылезали за viewBox. */
  const anchor = (i: number) => (i === 0 ? 'start' : i === lastMonth ? 'end' : 'middle')

  return (
    <Page
      rail={
        <>
          <Card>
            <CardHead title="Повышенный кэшбэк" />
            <div className={shared.kv}>
              {CATS.map(c => (
                <div key={c.name} className={shared.kvRow}>
                  <span className={shared.kvLabel}>{c.name}</span>
                  <span className={shared.kvValue}>{c.pct}%</span>
                </div>
              ))}
            </div>
          </Card>
          <Card style={{ background: 'var(--warning-soft)', borderColor: '#FDE68A' }}>
            <div className="label" style={{ color: '#B45309' }}>Доступно к обмену</div>
            <div style={{ fontSize: 30, fontWeight: 700, marginTop: 8, letterSpacing: '-.02em' }}>
              {cashback ? `${points(cashback.points)} б` : '— б'}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-2)', marginTop: 6 }}>
              Это {money(cashback?.total ?? 0)}. Баллы копятся за покупки по карте и меняются на рубли.
            </div>
          </Card>
          <Card>
            <CardHead title="Партнёры" />
            <div className={shared.kv}>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Яндекс Плюс</span><span className={shared.kvValue}>−20%</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Ozon Premium</span><span className={shared.kvValue}>−50%</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Аптека «Забота»</span><span className={shared.kvValue}>−10%</span></div>
            </div>
          </Card>
        </>
      }
    >
      <Stack gap={20}>
        <div className={styles.hero}>
          <DarkBackdrop />
          <div className={styles.heroContent}>
            <div className={styles.heroMain}>
              <div className={styles.heroLabel}>
                Начислено за {current?.label ?? 'месяц'}
              </div>
              {failed ? (
                <div className={styles.heroSum}>— ₽</div>
              ) : cashback ? (
                <div className={styles.heroSum}>{money(current?.amount ?? cashback.total)}</div>
              ) : (
                <div className={styles.heroSum} aria-busy="true">…</div>
              )}
              <div className={styles.heroNote}>
                {points(cashback?.points ?? 0)} баллов на счёте · 1 балл = 0,1 ₽
              </div>
            </div>
            <div className={styles.heroFoot}>
              Баллы начисляются за покупки по карте · обменять {money(cashback?.total ?? 0)}
            </div>
          </div>
        </div>

        <Card>
          <CardHead title="Начисления" action="Вся история" to="/app/cashback" />
          <div className={styles.sub}>Последние пять покупок с кэшбэком</div>
          {failed && <ErrorState message="Кэшбэк не загрузился." onRetry={load} />}
          {!cashback && !failed && <Skeleton rows={3} height={58} />}
          {cashback && entries.length === 0 && (
            <EmptyState icon="gift" title="Начислений пока нет"
              text="Кэшбэк придёт после первых покупок по карте." />
          )}
          {entries.slice(0, RECENT).map(e => (
            <div key={e.id} className={shared.listRow}>
              <CategoryTile name={e.category} icon={categoryIcon(e.category)} size={38} />
              <div className={shared.listMain}>
                <div className={shared.listTitle}>{e.category}</div>
                <div className={shared.listSub}>{ruDate(e.createdAt)} · {e.rate}%</div>
              </div>
              <div className={styles.cash}>+ {money(e.amount)}</div>
            </div>
          ))}
        </Card>

        {months.length > 0 && (
          <Card>
            {/* Подпись держим в строке заголовка: отдельной строкой она съедает высоту карточки. */}
            <CardHead title={
              <>
                Кэшбэк по месяцам{' '}
                <span className={styles.headHint}>начисления за последние полгода</span>
              </>
            } />
            <svg className={styles.chart} viewBox="0 0 900 220" width="100%"
              role="img"
              aria-label={`Кэшбэк по месяцам: ${months.map(m => `${cap(m.label)} — ${money(m.amount)}`).join(', ')}`}>
              {GRID.map(y => (
                <line key={y} className={styles.grid} x1={CHART.l} x2={CHART.w - CHART.r} y1={y} y2={y} />
              ))}

              {ticks.map(t => (
                <text key={t.y} className={styles.axis} x={CHART.l - 12} y={t.y} dy=".32em"
                  textAnchor="end">{axisMoney(t.value)}</text>
              ))}

              <path className={styles.line} d={line} pathLength={1} />

              {months.map((m, i) => (
                <g key={`${m.label}-${i}`}>
                  <circle className={styles.dot} cx={xOf(i)} cy={yOf(m.amount)} r={3}
                    style={{ '--i': i } as CSSProperties} />
                  <text className={styles.value} x={xOf(i)} y={yOf(m.amount) - 12}
                    textAnchor={anchor(i)} style={{ '--i': i } as CSSProperties}>{money(m.amount)}</text>
                  <text className={styles.month} x={xOf(i)} y={CHART.h - 10}
                    textAnchor={anchor(i)}>{cap(m.label)}</text>
                </g>
              ))}
            </svg>
          </Card>
        )}
      </Stack>
    </Page>
  )
}
