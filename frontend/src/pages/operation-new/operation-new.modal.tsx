import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/primitives'
import { Icon } from '../../components/ui/Icon'
import { Select } from '../../components/ui/Select'
import { AccountBadge } from '../../components/ui/AccountBadge'
import { Skeleton, EmptyState, ErrorState } from '../../components/ui/states'
import { LAST_ERROR } from '../../api/http'
import { accountsApi } from '../../api/accounts.api'
import { operationsApi } from '../../api/operations.api'
import { useToast } from '../../contexts/toast-context'
import { parseMoney, money } from '../../services/money'
import { accountHint } from '../../services/account-tone'
import type { Account, Category } from '../../interfaces/domain'
import styles from './operation-new.module.css'

type Kind = 'expense' | 'income' | 'transfer'

const KIND_LABEL: Record<Kind, string> = { expense: 'Расход', income: 'Доход', transfer: 'Перевод' }

export function OperationNewModal() {
  const navigate = useNavigate()
  const { push } = useToast()
  const [kind, setKind] = useState<Kind>('expense')
  const [amount, setAmount] = useState('1 240')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [accountId, setAccountId] = useState<string | null>(null)
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [note, setNote] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'loading' | 'error' | 'empty' | 'success'>('loading')
  const [submitError, setSubmitError] = useState('')

  function load() {
    setStatus('loading')
    Promise.all([accountsApi.categories(), accountsApi.list()]).then(([cats, accs]) => {
      if (!cats || !accs) { setStatus('error'); return }
      setCategories(cats)
      setAccounts(accs)
      setAccountId(prev => prev ?? accs[0]?.id ?? null)
      setStatus(accs.length ? 'success' : 'empty')
    })
  }

  useEffect(load, [])

  const visible = useMemo(
    () => categories.filter(c => (kind === 'income' ? c.kind === 'income' : c.kind === 'expense')),
    [categories, kind],
  )

  const parsed = parseMoney(amount)
  const amountError = parsed === null ? 'Сумма должна быть числом' : parsed <= 0 ? 'Сумма должна быть больше 0' : ''
  const categoryError = !categoryId ? 'Выберите категорию' : ''
  const valid = !amountError && !categoryError && accountId !== null

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!valid || parsed === null || !categoryId || !accountId) return
    setSubmitError('')
    setSaving(true)
    const now = new Date()
    const stamp = new Date(`${date}T00:00:00`)
    stamp.setHours(now.getHours(), now.getMinutes(), 0, 0)
    const op = await operationsApi.create({
      accountId, categoryId, kind: kind === 'income' ? 'income' : 'expense',
      amount: parsed, occurredAt: stamp.toISOString(), merchant: note || 'Без названия',
    })
    setSaving(false)
    if (!op) {
      setSubmitError(LAST_ERROR.message || 'Не удалось сохранить операцию')
      push('Не удалось сохранить операцию', 'error')
      return
    }
    push('Операция добавлена', 'success')
    navigate(-1)
  }

  const account = accounts.find(a => a.id === accountId)

  return (
    <Modal open title="Новая операция"
      subtitle={`${KIND_LABEL[kind]} · ${account?.name ?? 'счёт не выбран'}`}
      onClose={() => navigate(-1)}
      footer={
        <>
          <Button type="button" onClick={() => navigate(-1)}>Отмена</Button>
          <Button type="submit" form="op-form" variant="primary" disabled={saving}>
            {saving ? 'Сохраняем…' : 'Добавить операцию'}
          </Button>
        </>
      }>
      {status === 'loading' && <Skeleton rows={3} height={64} />}
      {status === 'error' && <ErrorState message="Форма не загрузилась: нет категорий и счетов." onRetry={load} />}
      {status === 'empty' && (
        <EmptyState icon="card" title="Нет счёта для операции"
          text="Добавьте карту или счёт, чтобы записывать траты." />
      )}
      <form id="op-form" onSubmit={submit} className={styles.form} noValidate hidden={status !== 'success'}>
        <div className={styles.tabs} role="tablist">
          {(['expense', 'income', 'transfer'] as Kind[]).map(k => (
            <button key={k} type="button" role="tab" aria-selected={kind === k}
              className={`${styles.tab} ${kind === k ? styles.tabOn : ''}`} onClick={() => setKind(k)}>
              {KIND_LABEL[k]}
            </button>
          ))}
        </div>

        <div className={`${styles.amountBox} ${touched && amountError ? styles.amountError : ''}`}>
          <input
            className={styles.amountInput} value={amount} inputMode="decimal"
            onChange={e => setAmount(e.target.value)} aria-label="Сумма операции"
            placeholder="0" autoFocus
          />
          <span className={styles.currency}>₽</span>
          <div className={styles.amountHint}>
            {touched && amountError ? amountError : 'Сумма операции'}
          </div>
        </div>

        <div className={styles.field}>
          <div className={styles.label}>Категория</div>
          <div className={styles.chips}>
            {visible.map(c => (
              <Chip key={c.id} active={categoryId === c.id} onClick={() => setCategoryId(c.id)}>
                <span className={styles.chipIcon}>
                  <Icon name={(c.icon ?? 'wallet') as 'cart'} size={15} />
                </span>
                {c.name}
              </Chip>
            ))}
          </div>
          {touched && categoryError && <div className={styles.err}>{categoryError}</div>}
        </div>

        <div className={styles.row2}>
          <div className={styles.field}>
            <div className={styles.label}>Счёт списания</div>
            <Select
              ariaLabel="Счёт списания"
              value={accountId ?? ''}
              onChange={setAccountId}
              placeholder="Выберите счёт"
              options={accounts.map(a => ({
                value: a.id,
                label: a.name,
                hint: accountHint(a),
                icon: <AccountBadge account={a} size={28} />,
                trailing: money(a.balance),
              }))}
            />
          </div>
          <div className={styles.field} style={{ maxWidth: 190 }}>
            <div className={styles.label}>Дата</div>
            <input className={styles.select} type="date" value={date} aria-label="Дата операции"
              onChange={e => setDate(e.target.value)} />
          </div>
        </div>

        {submitError && <div className={styles.err} role="alert">{submitError}</div>}

        <div className={styles.field}>
          <div className={styles.label}>Комментарий</div>
          <div className={styles.inputWrap}>
            <Icon name="edit" size={16} />
            <input value={note} onChange={e => setNote(e.target.value)}
              placeholder="Закупка на неделю" aria-label="Комментарий" />
          </div>
        </div>
      </form>
    </Modal>
  )
}
