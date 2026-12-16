/* Кэшбэк: начисления и партнёры из демо-данных. */
import { useStore } from '../data/store.js'
import { money } from '../lib/format.js'
import { Card } from '../components/ui.jsx'

export function CashbackScreen() {
  const { cashback } = useStore()
  const points = cashback.reduce((sum, entry) => sum + entry.points, 0)
  const rubles = cashback.reduce((sum, entry) => sum + entry.amount, 0)

  return (
    <div className="stack">
      <div className="grid grid-3">
        <div className="stat">
          <div className="stat-label">Баллы за месяц</div>
          <div className="stat-value">{points.toLocaleString('ru-RU')}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Балл в рублях</div>
          <div className="stat-value">0,01 ₽</div>
          <div className="stat-hint">≈ {money(points * 1)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Оборот с кэшбэком</div>
          <div className="stat-value">{money(rubles)}</div>
        </div>
      </div>

      <Card title="Начисления">
        <div className="list">
          {cashback.map((entry) => (
            <div className="list-row" key={entry.id}>
              <span className="cat-badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent-deep)' }}>
                {entry.points > 999 ? '5%' : '1%'}
              </span>
              <div className="grow">
                <div className="name">{entry.partner}</div>
                <div className="sub">{entry.category} · {money(entry.amount)}</div>
              </div>
              <div className="mono">+{entry.points.toLocaleString('ru-RU')} б.</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
