/* Счета и карты: балансы, блокировка карты, структура средств. */
import { toggleAccount, totalBalance, useStore } from '../data/store.js'
import { money } from '../lib/format.js'
import { Button, Card } from '../components/ui.jsx'

const KIND_LABEL = { card: 'Карта', savings: 'Накопительный', cash: 'Наличные' }

export function AccountsScreen() {
  const data = useStore()
  const total = totalBalance(data)

  return (
    <div className="stack">
      <Card title="Всего на счетах">
        <div className="grid grid-3">
          <div className="stat">
            <div className="stat-label">Общий баланс</div>
            <div className="stat-value">{money(total)}</div>
          </div>
          {data.accounts.slice(0, 2).map((account) => (
            <div className="stat" key={account.id}>
              <div className="stat-label">{account.name}</div>
              <div className="stat-value">{money(account.balance)}</div>
              <div className="stat-hint">{account.bank}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-3">
        {data.accounts.map((account) => (
          <div className="card" key={account.id} style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span className="name">{account.name}</span>
              {account.frozen && <span className="chip">заблокирована</span>}
            </div>
            <div className="small muted" style={{ marginTop: 4 }}>
              {KIND_LABEL[account.kind]} · {account.bank || 'наличные'}
            </div>
            <div className="stat-value" style={{ marginTop: 10 }}>{money(account.balance)}</div>
            <div style={{ marginTop: 12 }}>
              <Button size="sm" onClick={() => toggleAccount(account.id)}>
                {account.frozen ? 'Разблокировать' : 'Заблокировать'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
