import { useEffect, useMemo, useState } from 'react'
import { Page } from '../../components/layout/Page'
import { Button } from '../../components/ui/Button'
import { Card, CardHead, Chip } from '../../components/ui/primitives'
import { Skeleton, EmptyState, ErrorState } from '../../components/ui/states'
import { Icon, type IconName } from '../../components/ui/Icon'
import { insightsApi } from '../../api/insights.api'
import { settingsApi } from '../../api/settings.api'
import { useToast } from '../../contexts/toast-context'
import type { Notification } from '../../interfaces/domain'
import styles from './notifications.module.css'

type FilterKey = 'all' | 'operation' | 'goals' | 'system'
type TopicKey = 'cards' | 'budgets' | 'goals' | 'marketing'

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'Все' },
  { key: 'operation', label: 'Операции' },
  { key: 'goals', label: 'Цели и бюджеты' },
  { key: 'system', label: 'Система' },
]

const TOPICS: Array<{ key: TopicKey; label: string }> = [
  { key: 'cards', label: 'Операции по картам' },
  { key: 'budgets', label: 'Бюджеты и лимиты' },
  { key: 'goals', label: 'Цели и накопления' },
  { key: 'marketing', label: 'Маркетинг и новости' },
]

const TOPIC_DEFAULTS: Record<TopicKey, boolean> = {
  cards: true, budgets: true, goals: true, marketing: false,
}

const TYPE_ICON: Record<Notification['type'], IconName> = {
  operation: 'swap', budget: 'card', goal: 'target', system: 'bell',
}

function matches(type: Notification['type'], filter: FilterKey): boolean {
  if (filter === 'all') return true
  if (filter === 'goals') return type === 'goal' || type === 'budget'
  return type === filter
}

export function NotificationsPage() {
  const { push } = useToast()
  const [items, setItems] = useState<Notification[] | null>(null)
  const [filter, setFilter] = useState<FilterKey>('all')
  const [read, setRead] = useState<Set<string>>(new Set())
  const [failed, setFailed] = useState(false)
  const [topics, setTopics] = useState<Record<TopicKey, boolean>>(TOPIC_DEFAULTS)
  const [savingTopic, setSavingTopic] = useState<TopicKey | null>(null)

  function load() {
    setFailed(false)
    setItems(null)
    insightsApi.notifications().then(list => {
      if (!list) { setFailed(true); return }
      setItems(list)
    })
  }

  useEffect(load, [])

  useEffect(() => {
    settingsApi.get().then(res => {
      if (!res) return
      const raw = res.notifications ?? {}
      const next = { ...TOPIC_DEFAULTS }
      for (const t of TOPICS) {
        if (typeof raw[t.key] === 'boolean') next[t.key] = raw[t.key] as boolean
      }
      setTopics(next)
    })
  }, [])

  async function markAll() {
    const ok = await insightsApi.readAllNotifications()
    if (!ok) { push('Не удалось отметить уведомления', 'error'); return }
    setRead(new Set((items ?? []).map(n => n.id)))
    setItems(prev => prev ? prev.map(n => ({ ...n, isRead: true })) : prev)
  }

  async function toggleTopic(key: TopicKey) {
    const before = topics
    const next = { ...topics, [key]: !topics[key] }
    setTopics(next)
    setSavingTopic(key)
    const saved = await settingsApi.patch({ notifications: next })
    setSavingTopic(null)
    if (!saved) {
      setTopics(before)
      push('Не удалось сохранить настройку', 'error')
    }
  }

  const visible = useMemo(
    () => (items ?? []).filter(n => matches(n.type, filter)),
    [items, filter],
  )

  const unread = useMemo(
    () => (items ?? []).filter(n => !n.isRead && !read.has(n.id)).length,
    [items, read],
  )

  return (
    <Page
      rail={
        <Card>
          <CardHead title="Настройки уведомлений" />
          {TOPICS.map(t => (
            <div key={t.key} className={styles.settingRow}>
              <span>{t.label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={topics[t.key]}
                aria-label={t.label}
                disabled={savingTopic === t.key}
                onClick={() => void toggleTopic(t.key)}
                className={`${styles.switch} ${topics[t.key] ? styles.switchOn : ''}`}
              >
                <span className={styles.knob} />
              </button>
            </div>
          ))}
        </Card>
      }
    >
      <Card>
        <div className={styles.head}>
          <h2 className={styles.headTitle}>Все уведомления</h2>
          <Button variant="ghost" size="sm" icon={<Icon name="check" size={14} />}
            onClick={() => void markAll()} disabled={!items || unread === 0}>
            Отметить все прочитанными
          </Button>
        </div>

        <div className={styles.filters}>
          {FILTERS.map(f => (
            <Chip key={f.key} active={filter === f.key} onClick={() => setFilter(f.key)}>
              {f.label}
            </Chip>
          ))}
        </div>

        {failed && <ErrorState message="Уведомления не загрузились." onRetry={load} />}
        {!items && !failed && <Skeleton rows={4} height={72} />}
        {items && visible.length === 0 && (
          <EmptyState icon="bell" title="Здесь пусто" text="В этой категории пока нет уведомлений." />
        )}

        <ul className={styles.list}>
          {visible.map(n => {
            const isRead = n.isRead || read.has(n.id)
            return (
              <li key={n.id} className={styles.item}>
                <span className={`${styles.tile} ${styles[`tile_${n.type}`]}`} aria-hidden="true">
                  <Icon name={TYPE_ICON[n.type]} size={18} />
                </span>
                <div className={styles.itemMain}>
                  <div className={styles.itemTitle}>{n.title}</div>
                  <div className={styles.itemSub}>{n.body}</div>
                </div>
                <div className={styles.time}>{n.time}</div>
                <span className={`${styles.dot} ${isRead ? styles.dotRead : ''}`}
                  role={isRead ? undefined : 'img'}
                  aria-label={isRead ? undefined : 'Непрочитанное'} />
              </li>
            )
          })}
        </ul>
      </Card>
    </Page>
  )
}
