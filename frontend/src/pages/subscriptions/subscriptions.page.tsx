import { useEffect, useMemo, useState } from 'react'
import { Page, Stack } from '../../components/layout/Page'
import { Button } from '../../components/ui/Button'
import { Card, CardHead, Chip, Field } from '../../components/ui/primitives'
import { CategoryTile } from '../../components/ui/CategoryTile'
import { Skeleton, EmptyState, ErrorState } from '../../components/ui/states'
import { Icon, type IconName } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../contexts/toast-context'
import { parseMoney, money } from '../../services/money'
import { ruDate } from '../../services/date'
import { plural } from '../../services/plural'
import { subscriptionsApi } from '../../api/subscriptions.api'
import { LAST_ERROR } from '../../api/http'
import type { Subscription } from '../../interfaces/domain'
import { DarkBackdrop } from '../../components/ui/DarkBackdrop'
import styles from './subscriptions.module.css'

const TABS = [
  { key: 'active' as const, label: 'Активные' },
  { key: 'paused' as const, label: 'Отменённые' },
]

const PERIOD: Record<string, string> = {
  month: 'Ежемесячно', year: 'Ежегодно', week: 'Еженедельно', day: 'Ежедневно',
}

/* Иконка сервиса: в макете у каждой подписки своя, поэтому подбираем по названию */
const SERVICE_ICONS: Array<[RegExp, IconName]> = [
  [/музык|music|spotify|sound|audio|яндекс плюс/i, 'music'],
  [/кино|видео|ivi|netflix|youtube|premier/i, 'star'],
  [/icloud|apple|облак|диск|drive|хранен/i, 'card'],
  [/ozon|wildberries|маркет|доставк|магазин/i, 'cart'],
  [/такси|go|транспорт|метро/i, 'bolt'],
  [/notion|figma|adobe|офис|работ|книг|курс/i, 'book'],
  [/игр|game|steam|play|xbox/i, 'cup'],
]

function serviceIcon(name: string): IconName {
  return SERVICE_ICONS.find(([re]) => re.test(name))?.[1] ?? 'repeat'
}

export function SubscriptionsPage() {
  const { push } = useToast()
  const [items, setItems] = useState<Subscription[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [tab, setTab] = useState<'active' | 'paused'>('active')
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [next, setNext] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  function load() {
    setFailed(false)
    setItems(null)
    subscriptionsApi.list().then(res => {
      if (!res) { setFailed(true); return }
      setItems(res.items)
    })
  }

  useEffect(load, [])

  const active = useMemo(() => (items ?? []).filter(s => s.status === 'active'), [items])
  const shown = (items ?? []).filter(s => s.status === tab)
  const total = active.reduce((s, x) => s + x.amount, 0)
  const average = active.length ? Math.round(total / active.length) : 0
  const upcoming = useMemo(
    () => [...active].sort((a, b) => a.nextChargeAt.localeCompare(b.nextChargeAt)).slice(0, 4),
    [active],
  )
  const nearest = upcoming.at(0)?.nextChargeAt

  async function cancel(id: string) {
    const ok = await subscriptionsApi.cancel(id)
    if (!ok) { push(LAST_ERROR.message || 'Не удалось отменить подписку', 'error'); return }
    push('Подписка отменена', 'success')
    load()
  }

  async function create() {
    const parsed = parseMoney(amount)
    if (!name.trim()) { setFormError('Введите название'); return }
    if (parsed === null || parsed <= 0) { setFormError('Сумма должна быть больше 0'); return }
    if (!next) { setFormError('Укажите дату следующего списания'); return }

    setFormError('')
    setSaving(true)
    const created = await subscriptionsApi.create({ name: name.trim(), amount: parsed, nextChargeAt: next })
    setSaving(false)
    if (!created) { setFormError(LAST_ERROR.message || 'Не удалось добавить подписку'); return }

    push('Подписка добавлена', 'success')
    setOpen(false); setName(''); setAmount(''); setNext('')
    setTab('active')
    load()
  }

  return (
    <Page
      rail={
        <>
          <div className={styles.tip}>
            <span className={styles.tipIcon}><Icon name="bolt" size={20} /></span>
            <div>
              <div className={styles.tipTitle}>Годовая оплата выгоднее</div>
              <p className={styles.tipText}>
                Годовые тарифы у сервисов обычно дешевле месячных — загляните
                в условия своих подписок.
              </p>
              <Button variant="ghost" size="sm" className={styles.tipBtn}
                icon={<Icon name="plus" size={15} />} onClick={() => setOpen(true)}>
                Добавить подписку
              </Button>
            </div>
          </div>

          <Card>
            <CardHead title="Календарь списаний" />
            {upcoming.length === 0 && <div className={styles.calEmpty}>Списаний пока нет</div>}
            {upcoming.map(s => (
              <div key={s.id} className={styles.calRow}>
                <span className={styles.calDate}>{ruDate(s.nextChargeAt)}</span>
                <span className={styles.calName}>{s.name} · {money(s.amount)}</span>
              </div>
            ))}
          </Card>
        </>
      }
    >
      <Stack gap={20}>
        <div className={styles.hero}>
          <DarkBackdrop tone="brand" />
          <div className={styles.heroContent}>
            <div>
              <div className={styles.heroLabel}>Расходы на подписки в месяц</div>
              <div className={styles.heroSum}>{items ? money(total) : '— ₽'}</div>
              <div className={styles.heroMeta}>
                {items
                  ? `${active.length} ${plural(active.length, ['активная подписка', 'активные подписки', 'активных подписок'])} · ${money(total * 12)} в год`
                  : 'Загружаем подписки'}
              </div>
            </div>
            <div className={styles.heroFacts}>
              {items && active.length > 0 && (
                <span className={styles.fact}>Средняя подписка · {money(average)}</span>
              )}
              {nearest && (
                <span className={styles.fact}>
                  <Icon name="calendar" size={16} />
                  Следующее списание {ruDate(nearest)}
                </span>
              )}
            </div>
          </div>
        </div>

        <Card>
          <div className={styles.head}>
            <h2 className={styles.headTitle}>
              {tab === 'active' ? 'Активные подписки' : 'Отменённые подписки'}
            </h2>
            <div className={styles.tabs}>
              {TABS.map(t => (
                <Chip key={t.key} active={tab === t.key} onClick={() => setTab(t.key)}>{t.label}</Chip>
              ))}
            </div>
          </div>

          <div className={`${styles.table} ${styles.thead}`} aria-hidden="true">
            <span>Сервис</span>
            <span>Списание</span>
            <span>Стоимость</span>
            <span>Статус</span>
            <span />
          </div>

          {failed && <ErrorState message="Подписки не загрузились." onRetry={load} />}
          {!items && !failed && <Skeleton rows={4} height={66} />}

          {items && shown.length === 0 && (
            <EmptyState icon="music"
              title={tab === 'active' ? 'Активных подписок нет' : 'Отменённых подписок нет'}
              text={tab === 'active'
                ? 'Добавьте подписку, чтобы видеть регулярные списания.'
                : 'Здесь появятся подписки, которые вы отменили.'}
              action={tab === 'active' ? 'Добавить подписку' : undefined}
              onAction={tab === 'active' ? () => setOpen(true) : undefined} />
          )}

          {shown.map(s => (
            <div key={s.id} className={`${styles.table} ${styles.row}`}>
              <div className={styles.service}>
                <CategoryTile name={s.name} icon={serviceIcon(s.name)} size={40} />
                <div>
                  <div className={styles.name}>{s.name}</div>
                  <div className={styles.sub}>{PERIOD[s.period] ?? 'Регулярно'}</div>
                </div>
              </div>
              <span className={styles.date}>
                {s.status === 'active' ? ruDate(s.nextChargeAt) : '—'}
              </span>
              <span className={styles.price}>{money(s.amount)}<span>/мес</span></span>
              <span className={`${styles.badge} ${s.status === 'active' ? '' : styles.badgeOff}`}>
                {s.status === 'active' ? 'Активна' : 'Отменена'}
              </span>
              {s.status === 'active'
                ? <button className={styles.cancel} onClick={() => void cancel(s.id)}>Отменить</button>
                : <span />}
            </div>
          ))}
        </Card>
      </Stack>

      <Modal open={open} title="Новая подписка" subtitle="Регулярное списание по карте"
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Отмена</Button>
            <Button variant="primary" onClick={() => void create()} disabled={saving}>
              {saving ? 'Сохраняем…' : 'Добавить'}
            </Button>
          </>
        }>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Название">
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder="Например, Яндекс Плюс" aria-label="Название подписки" />
          </Field>
          <Field label="Сумма в месяц">
            <input value={amount} onChange={e => setAmount(e.target.value)} inputMode="decimal"
              placeholder="399" aria-label="Сумма подписки" />
          </Field>
          <Field label="Следующее списание">
            <input type="date" value={next} onChange={e => setNext(e.target.value)}
              aria-label="Дата следующего списания" />
          </Field>
          {formError && <div style={{ fontSize: 12, color: 'var(--danger)' }} role="alert">{formError}</div>}
        </div>
      </Modal>
    </Page>
  )
}
