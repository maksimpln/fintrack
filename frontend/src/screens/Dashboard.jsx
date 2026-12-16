/* Главная: свободная сумма, счета, последние операции и цели. */
import { Link } from 'react-router-dom'
import {
  accountById, categoryById, freeUntilSalary, monthOperations, totalBalance, useStore,
} from '../data/store.js'
import { dayMonth, money, plural, signedMoney } from '../lib/format.js'
import { Button, Card, Progress } from '../components/ui.jsx'

export function DashboardScreen() {
  const data = useStore()
  const { free, mandatory, daysLeft, balance } = freeUntilSalary(data)
  const operations = [...data.operations]
    .sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt))
    .slice(0, 6)
  const monthOps = monthOperations(data)
  const spent = monthOps.filter((operation) => operation.kind === 'expense').reduce((sum, operation) => sum + operation.amount, 0)

  return (
    <div className="stack">
      <section className="grid grid-2">
        <div className="hero">
          <div className="hero-label">Свободно до зарплаты</div>
          <div className="hero-sum">{money(free)}</div>
          <div className="hero-note">
            после обязательных платежей {money(mandatory)} · осталось {daysLeft} {plural(daysLeft, ['день', 'дня', 'дней'])}
          </div>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/app/operations?new=expense">Добавить операцию</Link>
            <Link className="btn" to="/app/budgets">Бюджеты</Link>
          </div>
        </div>

        <div className="stack">
          <div className="stat">
            <div className="stat-label">Всего на счетах</div>
            <div className="stat-value">{money(balance)}</div>
            <div className="stat-hint">{data.accounts.length} счетов · обновляется сразу</div>
          </div>
          <div className="stat">
            <div className="stat-label">Расходы за месяц</div>
            <div className="stat-value">{money(spent)}</div>
            <div className="stat-hint">по {monthOps.filter((operation) => operation.kind === 'expense').length} операциям</div>
          </div>
        </div>
      </section>

      <section className="grid grid-2">
        <Card
          title="Счета и карты"
          action={<Link className="card-link" to="/app/accounts">Все счета →</Link>}
        >
          <div className="list">
            {data.accounts.slice(0, 5).map((account) => (
              <div className="list-row" key={account.id}>
                <span
                  className="cat-badge"
                  style={{ background: account.frozen ? 'var(--surface-3)' : 'var(--accent-soft)', color: account.frozen ? 'var(--text-2)' : 'var(--accent-deep)' }}
                >
                  {account.bank ? account.bank[0] : 'Н'}
                </span>
                <div className="grow">
                  <div className="name">{account.name}</div>
                  <div className="sub">{account.bank || 'Наличные'}{account.frozen ? ' · заблокирована' : ''}</div>
                </div>
                <div className="mono">{money(account.balance)}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Последние операции"
          action={<Link className="card-link" to="/app/operations">Все операции →</Link>}
        >
          {operations.length === 0 ? (
            <div className="empty"><div className="empty-title">Операций пока нет</div></div>
          ) : (
            <div className="list">
              {operations.map((operation) => {
                const category = categoryById(data, operation.categoryId)
                return (
                  <div className="list-row" key={operation.id}>
                    <span className="cat-badge" style={{ background: `${category?.color}1A`, color: category?.color }}>
                      {(category?.name || '?')[0]}
                    </span>
                    <div className="grow">
                      <div className="name">{operation.merchant}</div>
                      <div className="sub">{category?.name} · {dayMonth(operation.occurredAt)} · {accountById(data, operation.accountId)?.name}</div>
                    </div>
                    <div className={`mono ${operation.kind}`}>{signedMoney(operation.amount, operation.kind)}</div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </section>

      <Card title="Цели" action={<Link className="card-link" to="/app/goals">Все цели →</Link>}>
        <div className="grid grid-3">
          {data.goals.slice(0, 3).map((goal) => {
            const percent = Math.round((goal.saved / goal.target) * 100)
            return (
              <div key={goal.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span className="name">{goal.name}</span>
                  <span className="small muted">{percent}%</span>
                </div>
                <Progress value={goal.saved / goal.target} />
                <div className="small muted" style={{ marginTop: 6 }}>
                  {money(goal.saved)} из {money(goal.target)} · {goal.deadline}
                </div>
              </div>
            )
          })}
        </div>
        <div style={{ marginTop: 16 }}>
          <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>К началу</Button>
        </div>
      </Card>
    </div>
  )
}
