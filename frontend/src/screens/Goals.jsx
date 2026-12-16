/* Цели: создание, изменение, пополнение и удаление. */
import { useState } from 'react'
import {
  contributeGoal, createGoal, deleteGoal, updateGoal, useStore,
} from '../data/store.js'
import { money } from '../lib/format.js'
import {
  Button, Card, ConfirmDialog, Empty, Field, Input, Modal, Progress,
} from '../components/ui.jsx'

function GoalForm({ initial, onClose }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    target: initial ? String(initial.target / 100) : '',
    monthly: initial ? String(initial.monthly / 100) : '',
    deadline: initial?.deadline || '',
  })
  const [errors, setErrors] = useState({})
  const update = (patch) => setForm((previous) => ({ ...previous, ...patch }))

  const submit = (event) => {
    event.preventDefault()
    const result = initial ? updateGoal(initial.id, form) : createGoal(form)
    if (result && result.ok === false) {
      setErrors(result.errors)
      return
    }
    onClose()
  }

  return (
    <Modal
      title={initial ? 'Изменить цель' : 'Новая цель'}
      onClose={onClose}
      footer={(
        <>
          <Button onClick={onClose}>Отмена</Button>
          <Button variant="primary" type="submit" form="goal-form">Сохранить</Button>
        </>
      )}
    >
      <form id="goal-form" className="form-grid" onSubmit={submit} noValidate>
        <div className="form-full">
          <Field label="Название" error={errors.name}>
            <Input value={form.name} onChange={(event) => update({ name: event.target.value })} placeholder="Например, Отпуск" />
          </Field>
        </div>
        <Field label="Цель, ₽" error={errors.target}>
          <Input type="number" min="0" value={form.target} onChange={(event) => update({ target: event.target.value })} />
        </Field>
        <Field label="В месяц, ₽">
          <Input type="number" min="0" value={form.monthly} onChange={(event) => update({ monthly: event.target.value })} />
        </Field>
        <div className="form-full">
          <Field label="Срок" hint="Свободный текст, например «к 1 июня 2027»">
            <Input value={form.deadline} onChange={(event) => update({ deadline: event.target.value })} />
          </Field>
        </div>
      </form>
    </Modal>
  )
}

function ContributeForm({ goal, onClose }) {
  const [amount, setAmount] = useState('')
  return (
    <Modal
      title={`Пополнить «${goal.name}»`}
      onClose={onClose}
      footer={(
        <>
          <Button onClick={onClose}>Отмена</Button>
          <Button
            variant="primary"
            onClick={() => { contributeGoal(goal.id, amount); onClose() }}
          >
            Пополнить
          </Button>
        </>
      )}
    >
      <Field label="Сумма, ₽">
        <Input type="number" min="0" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0" />
      </Field>
      <div className="small muted" style={{ marginTop: 10 }}>
        Сейчас накоплено {money(goal.saved)} из {money(goal.target)}.
      </div>
    </Modal>
  )
}

export function GoalsScreen() {
  const data = useStore()
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [replenishing, setReplenishing] = useState(null)
  const [confirming, setConfirming] = useState(null)

  return (
    <div className="stack">
      <Card
        title="Цели накоплений"
        action={<Button variant="primary" onClick={() => setCreating(true)}>Новая цель</Button>}
      >
        {data.goals.length === 0 ? (
          <Empty title="Целей пока нет" text="Создайте первую цель и откладывайте понемногу." />
        ) : (
          <div className="grid grid-3">
            {data.goals.map((goal) => {
              const percent = Math.round((goal.saved / goal.target) * 100)
              return (
                <div className="card" key={goal.id} style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span className="name">{goal.name}</span>
                    <span className="small muted">{percent}%</span>
                  </div>
                  <div style={{ margin: '10px 0' }}>
                    <Progress value={goal.saved / goal.target} />
                  </div>
                  <div className="small muted">
                    {money(goal.saved)} из {money(goal.target)} · {goal.deadline}
                  </div>
                  <div className="small muted">В месяц: {money(goal.monthly)}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
                    <Button size="sm" onClick={() => setReplenishing(goal)}>Пополнить</Button>
                    <Button size="sm" onClick={() => setEditing(goal)}>Изменить</Button>
                    <Button size="sm" variant="danger" onClick={() => setConfirming(goal)}>Удалить</Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {creating && <GoalForm onClose={() => setCreating(false)} />}
      {editing && <GoalForm initial={editing} onClose={() => setEditing(null)} />}
      {replenishing && <ContributeForm goal={replenishing} onClose={() => setReplenishing(null)} />}
      {confirming && (
        <ConfirmDialog
          title="Удалить цель?"
          text={`Цель «${confirming.name}» и её накопления будут удалены из памяти браузера.`}
          onConfirm={() => deleteGoal(confirming.id)}
          onClose={() => setConfirming(null)}
        />
      )}
    </div>
  )
}
