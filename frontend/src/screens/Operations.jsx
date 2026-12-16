/* Операции: лента, фильтры и полный CRUD через модальное окно. */
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  accountById, categoryById, createOperation, deleteOperation, updateOperation, useStore,
} from '../data/store.js'
import { dayMonth, money, signedMoney } from '../lib/format.js'
import {
  Button, Card, ConfirmDialog, Empty, Field, Input, Modal, Select,
} from '../components/ui.jsx'

const emptyForm = (kind = 'expense') => ({
  kind,
  amount: '',
  categoryId: '',
  accountId: '',
  merchant: '',
  occurredAt: new Date().toISOString().slice(0, 10),
})

function OperationForm({ initial, data, onClose, onSaved }) {
  const [form, setForm] = useState(
    initial
      ? {
          kind: initial.kind,
          amount: String(initial.amount / 100),
          categoryId: initial.categoryId,
          accountId: initial.accountId,
          merchant: initial.merchant,
          occurredAt: initial.occurredAt.slice(0, 10),
        }
      : emptyForm(),
  )
  const [errors, setErrors] = useState({})

  const categories = data.categories.filter((category) => category.kind === form.kind)
  const update = (patch) => setForm((previous) => ({ ...previous, ...patch }))

  const submit = (event) => {
    event.preventDefault()
    const result = initial
      ? updateOperation(initial.id, form)
      : createOperation(form)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    onSaved()
  }

  return (
    <Modal
      title={initial ? 'Изменить операцию' : 'Новая операция'}
      onClose={onClose}
      footer={(
        <>
          <Button onClick={onClose}>Отмена</Button>
          <Button variant="primary" type="submit" form="operation-form">
            {initial ? 'Сохранить' : 'Добавить'}
          </Button>
        </>
      )}
    >
      <form id="operation-form" onSubmit={submit} className="form-grid" noValidate>
        <Field label="Тип">
          <Select value={form.kind} onChange={(event) => update({ kind: event.target.value, categoryId: '' })}>
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </Select>
        </Field>

        <Field label="Сумма, ₽" error={errors.amount}>
          <Input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="0"
            value={form.amount}
            invalid={Boolean(errors.amount)}
            onChange={(event) => update({ amount: event.target.value })}
          />
        </Field>

        <Field label="Категория" error={errors.categoryId}>
          <Select
            value={form.categoryId}
            invalid={Boolean(errors.categoryId)}
            onChange={(event) => update({ categoryId: event.target.value })}
          >
            <option value="">Выберите категорию</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </Select>
        </Field>

        <Field label="Счёт" error={errors.accountId}>
          <Select
            value={form.accountId}
            invalid={Boolean(errors.accountId)}
            onChange={(event) => update({ accountId: event.target.value })}
          >
            <option value="">Выберите счёт</option>
            {data.accounts.map((account) => (
              <option key={account.id} value={account.id}>{account.name}</option>
            ))}
          </Select>
        </Field>

        <Field label="Получатель" error={errors.merchant}>
          <Input
            placeholder="Например, Пятёрочка"
            value={form.merchant}
            invalid={Boolean(errors.merchant)}
            onChange={(event) => update({ merchant: event.target.value })}
          />
        </Field>

        <Field label="Дата">
          <Input
            type="date"
            value={form.occurredAt}
            onChange={(event) => update({ occurredAt: event.target.value })}
          />
        </Field>
      </form>
    </Modal>
  )
}

export function OperationsScreen() {
  const data = useStore()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [kind, setKind] = useState('all')
  const [categoryId, setCategoryId] = useState('all')
  const [editing, setEditing] = useState(null)
  const [confirming, setConfirming] = useState(null)
  const [creating, setCreating] = useState(params.get('new') === 'expense')

  const closeForm = () => {
    setCreating(false)
    setEditing(null)
    if (params.get('new')) {
      const next = new URLSearchParams(params)
      next.delete('new')
      setParams(next, { replace: true })
    }
  }

  const rows = useMemo(() => {
    return [...data.operations]
      .sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt))
      .filter((operation) => (kind === 'all' ? true : operation.kind === kind))
      .filter((operation) => (categoryId === 'all' ? true : operation.categoryId === categoryId))
      .filter((operation) => {
        const query = search.trim().toLowerCase()
        if (!query) return true
        const category = categoryById(data, operation.categoryId)
        return `${operation.merchant} ${category?.name || ''}`.toLowerCase().includes(query)
      })
  }, [data, kind, categoryId, search])

  const totals = rows.reduce(
    (acc, operation) => {
      if (operation.kind === 'expense') acc.expense += operation.amount
      else acc.income += operation.amount
      return acc
    },
    { expense: 0, income: 0 },
  )

  return (
    <div className="stack">
      <Card
        title={`Все операции · ${rows.length}`}
        action={<Button variant="primary" onClick={() => setCreating(true)}>Добавить</Button>}
      >
        <div className="grid grid-4" style={{ marginBottom: 16 }}>
          <Field label="Поиск">
            <Input placeholder="Получатель или категория" value={search} onChange={(event) => setSearch(event.target.value)} />
          </Field>
          <Field label="Тип">
            <Select value={kind} onChange={(event) => setKind(event.target.value)}>
              <option value="all">Все</option>
              <option value="expense">Расходы</option>
              <option value="income">Доходы</option>
            </Select>
          </Field>
          <Field label="Категория">
            <Select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              <option value="all">Все категории</option>
              {data.categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </Select>
          </Field>
          <div className="stat" style={{ padding: 12 }}>
            <div className="stat-label">Итоги отбора</div>
            <div className="small" style={{ marginTop: 6 }}>
              <span className="expense">−{money(totals.expense)}</span>
              {' · '}
              <span className="income">+{money(totals.income)}</span>
            </div>
          </div>
        </div>

        {rows.length === 0 ? (
          <Empty
            title="Ничего не найдено"
            text="Измените фильтры или добавьте новую операцию."
            action={<Button onClick={() => { setSearch(''); setKind('all'); setCategoryId('all') }}>Сбросить фильтры</Button>}
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Операция</th>
                  <th>Категория</th>
                  <th>Счёт</th>
                  <th>Дата</th>
                  <th style={{ textAlign: 'right' }}>Сумма</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((operation) => {
                  const category = categoryById(data, operation.categoryId)
                  return (
                    <tr key={operation.id}>
                      <td>{operation.merchant}</td>
                      <td>
                        <span className="chip" style={{ background: `${category?.color}1A`, color: category?.color }}>
                          {category?.name}
                        </span>
                      </td>
                      <td className="muted">{accountById(data, operation.accountId)?.name}</td>
                      <td className="muted">{dayMonth(operation.occurredAt)}</td>
                      <td className={`num mono ${operation.kind}`}>{signedMoney(operation.amount, operation.kind)}</td>
                      <td>
                        <div className="row-actions">
                          <Button size="sm" onClick={() => setEditing(operation)}>Изменить</Button>
                          <Button size="sm" variant="danger" onClick={() => setConfirming(operation)}>
                            Удалить
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {creating && <OperationForm data={data} onClose={closeForm} onSaved={closeForm} />}
      {editing && <OperationForm data={data} initial={editing} onClose={closeForm} onSaved={closeForm} />}
      {confirming && (
        <ConfirmDialog
          title="Удалить операцию?"
          text={`«${confirming.merchant}» на ${money(confirming.amount)} будет удалена из ленты, баланс счёта пересчитается.`}
          onConfirm={() => deleteOperation(confirming.id)}
          onClose={() => setConfirming(null)}
        />
      )}
    </div>
  )
}
