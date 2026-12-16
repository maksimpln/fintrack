import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Page, Stack } from '../../components/layout/Page'
import { Button } from '../../components/ui/Button'
import { Card, CardHead, Chip, Field, Tile } from '../../components/ui/primitives'
import { Icon } from '../../components/ui/Icon'
import { Select } from '../../components/ui/Select'
import { AccountBadge } from '../../components/ui/AccountBadge'
import { useToast } from '../../contexts/toast-context'
import { parseMoney, money } from '../../services/money'
import { accountHint } from '../../services/account-tone'
import { Skeleton, EmptyState, ErrorState } from '../../components/ui/states'
import { accountsApi } from '../../api/accounts.api'
import { transfersApi } from '../../api/transfers.api'
import { LAST_ERROR } from '../../api/http'
import type { Account } from '../../interfaces/domain'
import shared from '../pages.module.css'
import styles from './transfers.module.css'

export function TransfersPage() {
  const { push } = useToast()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [fromId, setFromId] = useState('')
  const [toId, setToId] = useState('')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'loading' | 'error' | 'empty' | 'success'>('loading')

  async function load() {
    setStatus('loading')
    const list = await accountsApi.list()
    if (!list) { setStatus('error'); return }
    setAccounts(list)
    setFromId(prev => prev || list[0]?.id || '')
    setToId(prev => prev || list[1]?.id || '')
    setStatus(list.length ? 'success' : 'empty')
  }

  useEffect(() => { void load() }, [])

  const from = accounts.find(a => a.id === fromId)
  const targets = useMemo(() => accounts.filter(a => a.id !== fromId), [accounts, fromId])

  async function submit(e: FormEvent) {
    e.preventDefault()
    const parsed = parseMoney(amount)
    if (!fromId || !toId) { setError('Выберите счёт списания и зачисления'); return }
    if (fromId === toId) { setError('Счета совпадают'); return }
    if (parsed === null || parsed <= 0) { setError('Введите сумму больше 0'); return }
    if (from && parsed > from.balance) { setError('Недостаточно средств на счёте'); return }

    setError('')
    setSaving(true)
    const res = await transfersApi.create({
      fromAccountId: fromId,
      toAccountId: toId,
      amount: parsed,
      comment: comment || undefined,
      idempotencyKey: crypto.randomUUID(),
    })
    setSaving(false)

    if (!res) { setError(LAST_ERROR.message || 'Перевод не прошёл'); return }
    push(`Перевод ${money(res.amount)} отправлен`, 'success')
    setAmount(''); setComment('')
    await load()
  }

  return (
    <Page
      rail={
        <>
          <Card>
            <CardHead title="Счета" />
            {accounts.map(a => (
              <div key={a.id} className={shared.listRow}>
                <AccountBadge account={a} size={38} />
                <div className={shared.listMain}>
                  <div className={shared.listTitle}>{a.name}</div>
                  <div className={shared.listSub}>{accountHint(a)} · {money(a.balance)}</div>
                </div>
                {a.isFrozen && <span className={shared.listSub}>заблокирован</span>}
              </div>
            ))}
          </Card>
          <Card>
            <CardHead title="Лимиты переводов" />
            <div className={shared.kv}>
              <div className={shared.kvRow}><span className={shared.kvLabel}>В день</span><span className={shared.kvValue}>500 000 ₽</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>В месяц</span><span className={shared.kvValue}>1 500 000 ₽</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Без комиссии</span><span className={shared.kvValue}>до 100 000 ₽</span></div>
            </div>
          </Card>
        </>
      }
    >
      <Stack gap={20}>
        <Card>
          <CardHead title="Новый перевод" />
          {status === 'loading' && <Skeleton rows={3} height={50} />}
          {status === 'error' && (
            <ErrorState message="Счета не загрузились, перевод недоступен." onRetry={load} />
          )}
          {status === 'empty' && (
            <EmptyState icon="card" title="Нет счетов для перевода"
              text="Сначала добавьте счёт или карту в разделе «Счета и карты»." />
          )}
          {status === 'success' && (
          <form className={styles.form} onSubmit={submit} noValidate>
            <Field label="Счёт списания">
              <Select size="lg" value={fromId} ariaLabel="Счёт списания" onChange={setFromId}
                options={accounts.map(a => ({
                  value: a.id,
                  label: a.name,
                  hint: accountHint(a),
                  icon: <AccountBadge account={a} size={30} />,
                  trailing: money(a.balance),
                }))} />
            </Field>

            <Field label="Счёт зачисления">
              <Select size="lg" value={toId} ariaLabel="Счёт зачисления" onChange={setToId}
                options={targets.map(a => ({
                  value: a.id,
                  label: a.name,
                  hint: accountHint(a),
                  icon: <AccountBadge account={a} size={30} />,
                  trailing: money(a.balance),
                }))} />
            </Field>

            <Field label="Сумма">
              <div className={styles.amountWrap}>
                <input value={amount} onChange={e => setAmount(e.target.value)} inputMode="decimal"
                  placeholder="0" className={styles.amountInput} aria-label="Сумма перевода" />
                <span className={styles.currency}>₽</span>
              </div>
            </Field>

            <div className={styles.amountChips}>
              {[500, 1000, 5000].map(v => (
                <Chip key={v} onClick={() => setAmount(String(v))}>{money(v * 100)}</Chip>
              ))}
              <Chip onClick={() => setAmount(String(Math.floor((accounts.find(a => a.id === fromId)?.balance ?? 0) / 100)))}>
                Вся сумма
              </Chip>
            </div>

            <Field label="Комментарий" hint="Увидит только получатель">
              <div className={styles.inputWrap}>
                <Icon name="edit" size={16} />
                <input value={comment} onChange={e => setComment(e.target.value)}
                  placeholder="За обед" aria-label="Комментарий" />
              </div>
            </Field>

            {error && <div className={styles.err} role="alert">{error}</div>}

            <Button type="submit" variant="primary" size="lg" block disabled={saving}>
              {saving ? 'Отправляем…' : 'Перевести'}
            </Button>
          </form>
          )}
        </Card>

        <Card>
          <CardHead title="Доступно к переводу" />
          <div className={styles.accRow}>
            {from ? <AccountBadge account={from} size={38} /> : <Tile icon="card" />}
            <div className={shared.listMain}>
              <div className={shared.listTitle}>{from?.name ?? 'Счёт не выбран'}</div>
              <div className={shared.listSub}>
                {from ? `${accountHint(from)} · доступно ${money(from.balance)}` : 'Выберите счёт списания'}
              </div>
            </div>
            {from?.isFrozen && <Icon name="lock" size={16} />}
          </div>
        </Card>
      </Stack>
    </Page>
  )
}
