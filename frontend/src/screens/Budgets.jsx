/* Бюджеты: общий лимит и лимиты по категориям — редактируются на месте. */
import { useState } from 'react'
import { budgetState, updateBudgetLimit, updateBudgetTotal, useStore } from '../data/store.js'
import { money } from '../lib/format.js'
import { Button, Card, Field, Input, Progress } from '../components/ui.jsx'

export function BudgetsScreen() {
  const data = useStore()
  const { items, totalSpent, totalLimit } = budgetState(data)
  const [totalDraft, setTotalDraft] = useState(String(totalLimit / 100))
  const [drafts, setDrafts] = useState(() =>
    Object.fromEntries(items.map((item) => [item.category.id, String(item.limit / 100)])),
  )

  return (
    <div className="stack">
      <Card title="Бюджет месяца">
        <div className="grid grid-3">
          <div className="stat">
            <div className="stat-label">Лимит</div>
            <div className="stat-value">{money(totalLimit)}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Потрачено</div>
            <div className="stat-value">{money(totalSpent)}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Осталось</div>
            <div className="stat-value">{money(Math.max(0, totalLimit - totalSpent))}</div>
            <div style={{ marginTop: 8 }}>
              <Progress value={totalSpent / Math.max(1, totalLimit)} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginTop: 18, flexWrap: 'wrap' }}>
          <Field label="Новый общий лимит, ₽">
            <Input
              type="number"
              min="0"
              value={totalDraft}
              onChange={(event) => setTotalDraft(event.target.value)}
              style={{ width: 200 }}
            />
          </Field>
          <Button
            variant="primary"
            onClick={() => {
              updateBudgetTotal(totalDraft)
            }}
          >
            Сохранить лимит
          </Button>
        </div>
      </Card>

      <Card title="По категориям">
        <div className="list">
          {items.map((item) => {
            const percent = item.limit > 0 ? item.spent / item.limit : 0
            return (
              <div className="list-row" key={item.category.id} style={{ alignItems: 'flex-start', gap: 16 }}>
                <span className="cat-badge" style={{ background: `${item.category.color}1A`, color: item.category.color }}>
                  {item.category.name[0]}
                </span>
                <div className="grow">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span className="name">{item.category.name}</span>
                    <span className="small muted">{Math.round(percent * 100)}%</span>
                  </div>
                  <div style={{ margin: '8px 0 6px' }}>
                    <Progress value={percent} />
                  </div>
                  <div className="small muted">
                    {money(item.spent)} из {money(item.limit)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Input
                    type="number"
                    min="0"
                    value={drafts[item.category.id] ?? ''}
                    onChange={(event) => setDrafts((previous) => ({ ...previous, [item.category.id]: event.target.value }))}
                    style={{ width: 120 }}
                    aria-label={`Лимит для ${item.category.name}`}
                  />
                  <Button
                    size="sm"
                    onClick={() => updateBudgetLimit(item.category.id, drafts[item.category.id])}
                  >
                    Сохранить
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
