/* Подписки: список, пауза, удаление и добавление. */
import { useState } from 'react'
import {
  createSubscription, deleteSubscription, toggleSubscription, useStore,
} from '../data/store.js'
import { money } from '../lib/format.js'
import {
  Button, Card, ConfirmDialog, Empty, Field, Input, Modal,
} from '../components/ui.jsx'

function SubscriptionForm({ onClose }) {
  const [form, setForm] = useState({ name: '', amount: '', nextChargeAt: new Date().toISOString().slice(0, 10) })
  const [error, setError] = useState('')
  const update = (patch) => setForm((previous) => ({ ...previous, ...patch }))

  return (
    <Modal
      title="Новая подписка"
      onClose={onClose}
      footer={(
        <>
          <Button onClick={onClose}>Отмена</Button>
          <Button
            variant="primary"
            onClick={() => {
              const result = createSubscription(form)
              if (result?.ok === false) {
                setError(result.errors.form)
                return
              }
              onClose()
            }}
          >
            Добавить
          </Button>
        </>
      )}
    >
      <div className="form-grid">
        <div className="form-full">
          <Field label="Сервис">
            <Input value={form.name} onChange={(event) => update({ name: event.target.value })} placeholder="Например, Яндекс Плюс" />
          </Field>
        </div>
        <Field label="Сумма, ₽">
          <Input type="number" min="0" value={form.amount} onChange={(event) => update({ amount: event.target.value })} />
        </Field>
        <Field label="Следующее списание">
          <Input type="date" value={form.nextChargeAt} onChange={(event) => update({ nextChargeAt: event.target.value })} />
        </Field>
        {error && <div className="form-full field-error">{error}</div>}
      </div>
    </Modal>
  )
}

export function SubscriptionsScreen() {
  const data = useStore()
  const [creating, setCreating] = useState(false)
  const [confirming, setConfirming] = useState(null)
  const active = data.subscriptions.filter((subscription) => subscription.status === 'active')
  const monthly = active.reduce((sum, subscription) => sum + subscription.amount, 0)

  return (
    <div className="stack">
      <Card
        title="Регулярные списания"
        action={<Button variant="primary" onClick={() => setCreating(true)}>Добавить</Button>}
      >
        <div className="grid grid-3" style={{ marginBottom: 16 }}>
          <div className="stat">
            <div className="stat-label">Активных подписок</div>
            <div className="stat-value">{active.length}</div>
          </div>
          <div className="stat">
            <div className="stat-label">В месяц</div>
            <div className="stat-value">{money(monthly)}</div>
          </div>
          <div className="stat">
            <div className="stat-label">В год</div>
            <div className="stat-value">{money(monthly * 12)}</div>
          </div>
        </div>

        {data.subscriptions.length === 0 ? (
          <Empty title="Подписок нет" text="Добавьте регулярный платёж, чтобы видеть его в бюджете." />
        ) : (
          <div className="list">
            {data.subscriptions.map((subscription) => (
              <div className="list-row" key={subscription.id}>
                <span className="cat-badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent-deep)' }}>
                  {subscription.name[0]}
                </span>
                <div className="grow">
                  <div className="name">{subscription.name}</div>
                  <div className="sub">
                    {subscription.status === 'active' ? 'активна' : 'на паузе'} · списание {subscription.nextChargeAt}
                  </div>
                </div>
                <div className="mono">{money(subscription.amount)}</div>
                <div className="row-actions">
                  <Button size="sm" onClick={() => toggleSubscription(subscription.id)}>
                    {subscription.status === 'active' ? 'Пауза' : 'Включить'}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setConfirming(subscription)}>Удалить</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {creating && <SubscriptionForm onClose={() => setCreating(false)} />}
      {confirming && (
        <ConfirmDialog
          title="Удалить подписку?"
          text={`«${confirming.name}» больше не будет учитываться в обязательных платежах.`}
          onConfirm={() => deleteSubscription(confirming.id)}
          onClose={() => setConfirming(null)}
        />
      )}
    </div>
  )
}
