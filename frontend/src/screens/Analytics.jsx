/* Аналитика: расходы по категориям и динамика за полгода. */
import { categoryTotals, dynamics, monthlyTotals, useStore } from '../data/store.js'
import { money, monthShort } from '../lib/format.js'
import { Card } from '../components/ui.jsx'

export function AnalyticsScreen() {
  const data = useStore()
  const totals = categoryTotals(data)
  const { expenses, incomes } = monthlyTotals(data)
  const max = Math.max(1, ...totals.map((item) => item.amount))
  const history = dynamics(data)
  const scale = Math.max(1, ...history.map((month) => Math.max(month.expenses, month.incomes)))

  return (
    <div className="stack">
      <div className="grid grid-3">
        <div className="stat">
          <div className="stat-label">Расходы за месяц</div>
          <div className="stat-value">{money(expenses)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Доходы за месяц</div>
          <div className="stat-value">{money(incomes)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Норма сбережений</div>
          <div className="stat-value">
            {incomes > 0 ? `${Math.round(((incomes - expenses) / incomes) * 100)}%` : '—'}
          </div>
        </div>
      </div>

      <Card title="Структура расходов">
        {totals.length === 0 ? (
          <div className="empty"><div className="empty-title">Расходов пока нет</div></div>
        ) : (
          <div className="list">
            {totals.map(({ category, amount }) => (
              <div className="list-row" key={category.id}>
                <span className="cat-badge" style={{ background: `${category.color}1A`, color: category.color }}>
                  {category.name[0]}
                </span>
                <div className="grow">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span className="name">{category.name}</span>
                    <span className="small muted">{money(amount)}</span>
                  </div>
                  <div className="progress">
                    <span style={{ width: `${Math.round((amount / max) * 100)}%`, background: category.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Динамика за полгода">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, minHeight: 180, paddingTop: 10 }}>
          {history.map((month) => (
            <div key={month.date.toISOString()} style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
              <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', justifyContent: 'center', height: 140 }}>
                <span
                  title={`Расходы: ${money(month.expenses)}`}
                  style={{ width: 12, height: `${(month.expenses / scale) * 100}%`, minHeight: 3, background: 'var(--danger)', borderRadius: 2 }}
                />
                <span
                  title={`Доходы: ${money(month.incomes)}`}
                  style={{ width: 12, height: `${(month.incomes / scale) * 100}%`, minHeight: 3, background: 'var(--success)', borderRadius: 2 }}
                />
              </div>
              <div className="small muted" style={{ marginTop: 8 }}>{monthShort(month.date)}</div>
            </div>
          ))}
        </div>
        <div className="small muted" style={{ marginTop: 8 }}>
          <span className="chip" style={{ background: '#FEE2E2', color: '#991B1B' }}>расходы</span>{' '}
          <span className="chip" style={{ background: '#DCFCE7', color: '#166534' }}>доходы</span>
        </div>
      </Card>
    </div>
  )
}
