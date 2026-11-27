import { useEffect, useState, type FormEvent } from 'react'
import { Page, Stack } from '../../components/layout/Page'
import { Button } from '../../components/ui/Button'
import { Card, CardHead, Field, Progress, Tile } from '../../components/ui/primitives'
import { Skeleton, EmptyState, ErrorState } from '../../components/ui/states'
import { Icon, type IconName } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { insightsApi } from '../../api/insights.api'
import { goalsApi } from '../../api/goals.api'
import { LAST_ERROR } from '../../api/http'
import { useToast } from '../../contexts/toast-context'
import { money, percent, parseMoney } from '../../services/money'
import type { Goal } from '../../interfaces/domain'
import shared from '../pages.module.css'
import styles from './goals.module.css'

export function GoalsPage() {
  const { push } = useToast()
  const [goals, setGoals] = useState<Goal[] | null>(null)
  const [failed, setFailed] = useState(false)

  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [deadline, setDeadline] = useState('')
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const [funding, setFunding] = useState<Goal | null>(null)
  const [fundAmount, setFundAmount] = useState('')
  const [fundTouched, setFundTouched] = useState(false)
  const [fundSaving, setFundSaving] = useState(false)
  const [fundError, setFundError] = useState('')

  function load() {
    setFailed(false)
    setGoals(null)
    insightsApi.goals().then(list => {
      if (!list) { setFailed(true); return }
      setGoals(list)
    })
  }

  useEffect(load, [])

  const totalSaved = (goals ?? []).reduce((s, g) => s + g.saved, 0)
  const totalTarget = (goals ?? []).reduce((s, g) => s + g.target, 0)
  const monthly = (goals ?? []).reduce((s, g) => s + g.monthly, 0)
  const nearest = (goals ?? [])[0]

  const targetKop = parseMoney(target)
  const nameError = !name.trim() ? 'Введите название' : ''
  const targetError = targetKop === null
    ? 'Сумма должна быть числом'
    : targetKop <= 0 ? 'Сумма должна быть больше 0' : ''

  const fundKop = parseMoney(fundAmount)
  const fundAmountError = fundKop === null
    ? 'Сумма должна быть числом'
    : fundKop <= 0 ? 'Сумма должна быть больше 0' : ''

  function openCreate() {
    setName(''); setTarget(''); setDeadline('')
    setTouched(false); setSubmitError('')
    setCreateOpen(true)
  }

  function openContribute(goal: Goal) {
    setFundAmount(''); setFundTouched(false); setFundError('')
    setFunding(goal)
  }

  async function submitCreate(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (nameError || targetError || targetKop === null) return

    setSubmitError('')
    setSaving(true)
    const created = await goalsApi.create({
      name: name.trim(),
      icon: 'target',
      targetAmount: targetKop,
      ...(deadline ? { deadline: new Date(`${deadline}T00:00:00`).toISOString() } : {}),
    })
    setSaving(false)
    if (!created) {
      setSubmitError(LAST_ERROR.message || 'Не удалось создать цель')
      return
    }

    push('Цель создана', 'success')
    setCreateOpen(false)
    load()
  }

  async function submitContribute(e: FormEvent) {
    e.preventDefault()
    setFundTouched(true)
    if (!funding || fundAmountError || fundKop === null) return

    setFundError('')
    setFundSaving(true)
    const ok = await goalsApi.contribute(funding.id, fundKop)
    setFundSaving(false)
    if (!ok) {
      setFundError(LAST_ERROR.message || 'Не удалось пополнить цель')
      return
    }

    push(`Пополнено на ${money(fundKop)} · отложено ${money(funding.saved + fundKop)}`, 'success')
    setFunding(null)
    load()
  }

  return (
    <Page
      rail={
        <Card>
          <CardHead title="Как это работает" />
          <div className={shared.kv}>
            <div className={shared.kvRow}><span className={shared.kvLabel}>Автопополнение</span><span className={shared.kvValue}>каждый месяц</span></div>
            <div className={shared.kvRow}><span className={shared.kvLabel}>Источник</span><span className={shared.kvValue}>Накопительный счёт</span></div>
            <div className={shared.kvRow}>
              <span className={shared.kvLabel}>Ближайшая цель</span>
              <span className={shared.kvValue}>{nearest ? `${nearest.name} · ${nearest.deadline}` : '—'}</span>
            </div>
          </div>
          <Button variant="ghost" block icon={<Icon name="plus" size={15} />} style={{ marginTop: 14 }} onClick={openCreate}>
            Создать цель
          </Button>
        </Card>
      }
    >
      <Stack gap={20}>
        <div className={`${shared.grid4} ${styles.stats}`}>
          <Card><div className="label">Активных целей</div><div className={styles.statValue}>{goals?.length ?? '—'}</div></Card>
          <Card><div className="label">Отложено всего</div><div className={styles.statValue}>{money(totalSaved)}</div></Card>
          <Card><div className="label">Средний прогресс</div><div className={styles.statValue} style={{ color: 'var(--accent)' }}>{percent(totalSaved, totalTarget)}%</div></Card>
          <Card><div className="label">Автопополнение</div><div className={styles.statValue}>{money(monthly)}<span className={styles.statUnit}>/мес</span></div></Card>
        </div>

        {failed && <Card><ErrorState message="Цели не загрузились." onRetry={load} /></Card>}
        {!goals && !failed && <Card><Skeleton rows={2} height={140} /></Card>}
        {goals?.length === 0 && (
          <Card><EmptyState icon="target" title="Целей пока нет"
            text="Поставьте первую цель — например, отпуск или подушку."
            action="Создать цель" onAction={openCreate} /></Card>
        )}

        <div className={shared.grid3}>
          {(goals ?? []).map(g => (
            <div key={g.id} className={shared.catCard}>
              <div className={shared.catTop}>
                <Tile icon={g.icon as IconName} />
                <span className={shared.catName}>{g.name}</span>
                <span className={shared.catPct}>{percent(g.saved, g.target)}%</span>
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-2)' }}>{money(g.saved)} из {money(g.target)}</div>
              <Progress value={percent(g.saved, g.target)} tone={g.tone} />
              <div className={shared.catFoot}>
                <span>{money(g.monthly)}/мес</span>
                <span>{g.deadline}</span>
              </div>
              <Button variant="ghost" size="sm" block icon={<Icon name="plus" size={14} />}
                onClick={() => openContribute(g)}>
                Пополнить
              </Button>
            </div>
          ))}
          <button type="button" className={`${shared.catCard} ${styles.newGoal}`} onClick={openCreate}>
            <Icon name="plus" size={22} />
            <span className={styles.newGoalText}>Новая цель</span>
          </button>
        </div>
      </Stack>

      <Modal open={createOpen} title="Новая цель" subtitle="Накопление с прогрессом по взносам"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button type="button" onClick={() => setCreateOpen(false)}>Отмена</Button>
            <Button type="submit" form="goal-create-form" variant="primary" disabled={saving}>
              {saving ? 'Сохраняем…' : 'Создать цель'}
            </Button>
          </>
        }>
        <form id="goal-create-form" className={styles.form} onSubmit={submitCreate} noValidate>
          <Field label="Название" error={touched ? nameError : undefined}>
            <input className={styles.input} value={name} onChange={e => setName(e.target.value)}
              placeholder="Например, отпуск на море" aria-label="Название цели"
              aria-invalid={touched && !!nameError} autoFocus />
          </Field>
          <Field label="Сумма цели" hint="Сколько нужно накопить, в рублях"
            error={touched ? targetError : undefined}>
            <input className={styles.input} value={target} onChange={e => setTarget(e.target.value)}
              inputMode="decimal" placeholder="150 000" aria-label="Сумма цели"
              aria-invalid={touched && !!targetError} />
          </Field>
          <Field label="Срок" hint="Необязательно — дата, к которой копим">
            <input className={styles.input} type="date" value={deadline}
              onChange={e => setDeadline(e.target.value)} aria-label="Срок достижения цели" />
          </Field>
          {submitError && <div className={styles.error} role="alert">{submitError}</div>}
        </form>
      </Modal>

      <Modal open={funding !== null} title="Пополнить цель" subtitle={funding?.name}
        onClose={() => setFunding(null)}
        footer={
          <>
            <Button type="button" onClick={() => setFunding(null)}>Отмена</Button>
            <Button type="submit" form="goal-contribute-form" variant="primary" disabled={fundSaving}>
              {fundSaving ? 'Пополняем…' : 'Пополнить'}
            </Button>
          </>
        }>
        {funding && (
          <form id="goal-contribute-form" className={styles.form} onSubmit={submitContribute} noValidate>
            <div className={styles.progressMeta}>
              <span>Отложено</span>
              <span><b>{money(funding.saved)}</b> из {money(funding.target)}</span>
            </div>
            <Progress value={percent(funding.saved, funding.target)} tone={funding.tone} />
            <Field label="Сумма пополнения" hint="В рублях"
              error={fundTouched ? fundAmountError : undefined}>
              <input className={styles.input} value={fundAmount} onChange={e => setFundAmount(e.target.value)}
                inputMode="decimal" placeholder="10 000" aria-label="Сумма пополнения"
                aria-invalid={fundTouched && !!fundAmountError} autoFocus />
            </Field>
            {fundError && <div className={styles.error} role="alert">{fundError}</div>}
          </form>
        )}
      </Modal>
    </Page>
  )
}
