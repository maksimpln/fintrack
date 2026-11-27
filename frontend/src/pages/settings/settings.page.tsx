import { useEffect, useRef, useState } from 'react'
import { Page } from '../../components/layout/Page'
import { Button } from '../../components/ui/Button'
import { Card, CardHead, Field } from '../../components/ui/primitives'
import { Modal } from '../../components/ui/Modal'
import { Icon } from '../../components/ui/Icon'
import { Select } from '../../components/ui/Select'
import { useAuth } from '../../contexts/auth-context'
import { useSettings } from '../../contexts/settings-context'
import { useToast } from '../../contexts/toast-context'
import { authApi } from '../../api/auth.api'
import { settingsApi } from '../../api/settings.api'
import { LAST_ERROR } from '../../api/http'
import { Skeleton, ErrorState } from '../../components/ui/states'
import shared from '../pages.module.css'
import styles from './settings.module.css'

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={onClick}
      className={`${styles.toggle} ${on ? styles.toggleOn : ''}`}>
      <span className={styles.knob} />
    </button>
  )
}

type Tab = 'profile' | 'main' | 'security' | 'data'

const TABS: Array<{ id: Tab; label: string; icon: 'user' | 'gear' | 'shield' | 'download' }> = [
  { id: 'profile', label: 'Профиль', icon: 'user' },
  { id: 'main', label: 'Основные', icon: 'gear' },
  { id: 'security', label: 'Безопасность', icon: 'shield' },
  { id: 'data', label: 'Данные', icon: 'download' },
]

export function SettingsPage() {
  const { user, logout, refreshUser } = useAuth()
  const { notifications, monthStartDay, update } = useSettings()
  const { push } = useToast()
  const [tab, setTab] = useState<Tab>('profile')
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const [formError, setFormError] = useState('')
  const [avatar, setAvatar] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [pwdOpen, setPwdOpen] = useState(false)
  const [pwd, setPwd] = useState({ current: '', next: '', repeat: '' })
  const [pwdError, setPwdError] = useState('')
  const [pwdSaving, setPwdSaving] = useState(false)
  const [delOpen, setDelOpen] = useState(false)
  const [delWord, setDelWord] = useState('')
  const [delError, setDelError] = useState('')
  const [delBusy, setDelBusy] = useState(false)

  function load() {
    setFailed(false)
    settingsApi.get().then(res => {
      if (!res) { setFailed(true); return }
      if (res.monthStartDay && res.monthStartDay !== monthStartDay) update({ monthStartDay: res.monthStartDay })
    })
  }

  useEffect(load, [])

  // Фото профиля живёт на стенде локально: серверного хранилища файлов нет.
  const avatarKey = `fintrack:avatar:${user?.email ?? ''}`
  useEffect(() => {
    if (!user) return
    setAvatar(localStorage.getItem(avatarKey))
  }, [user, avatarKey])

  function pickAvatar(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) { push('Нужен файл изображения', 'error'); return }
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result)
      setAvatar(src)
      localStorage.setItem(avatarKey, src)
      push('Фото обновлено', 'success')
    }
    reader.readAsDataURL(file)
  }

  function changePassword() {
    setPwdError('')
    if (pwd.next.length < 8) { setPwdError('Новый пароль короче 8 символов'); return }
    if (pwd.next !== pwd.repeat) { setPwdError('Пароли не совпадают'); return }
    setPwdSaving(true)
    authApi.changePassword(pwd.current, pwd.next).then(ok => {
      setPwdSaving(false)
      if (!ok) { setPwdError(LAST_ERROR.message || 'Не удалось сменить пароль'); return }
      setPwdOpen(false)
      setPwd({ current: '', next: '', repeat: '' })
      push('Пароль изменён', 'success')
    })
  }

  function deleteAccount() {
    setDelError('')
    if (delWord.trim().toUpperCase() !== 'УДАЛИТЬ') { setDelError('Напишите УДАЛИТЬ заглавными'); return }
    setDelBusy(true)
    authApi.deleteAccount().then(async ok => {
      setDelBusy(false)
      if (!ok) { setDelError(LAST_ERROR.message || 'Не удалось удалить аккаунт'); return }
      await logout()
      push('Аккаунт удалён', 'success')
    })
  }

  async function save() {
    setFormError('')
    if (name.trim().length < 2) { setFormError('Имя короче двух символов'); return }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setFormError('Проверьте адрес почты'); return }

    setSaving(true)
    const updated = await authApi.updateProfile({ name: name.trim(), email: email.trim() })
    setSaving(false)

    if (!updated) { setFormError(LAST_ERROR.message || 'Не удалось сохранить профиль'); return }
    setSaved(true)
    await refreshUser()
    push('Профиль сохранён', 'success')
    setTimeout(() => setSaved(false), 2000)
  }

  async function changeMonthDay(day: number) {
    update({ monthStartDay: day })
    const res = await settingsApi.patch({ monthStartDay: day })
    if (!res) push('Не удалось сохранить настройку', 'error')
  }

  return (
    <Page
      rail={
        <>
          <Card>
            <CardHead title="Аккаунт" />
            <div className={shared.kv}>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Тариф</span><span className={shared.kvValue}>Плюс · бесплатно</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Данные</span><span className={shared.kvValue}>Хранятся в РФ</span></div>
              <div className={shared.kvRow}><span className={shared.kvLabel}>Поддержка</span><span className={shared.kvValue}>help@fintrack.ru</span></div>
            </div>
          </Card>

          <Card>
            <CardHead title="Безопасность" />
            <div className={styles.security}>
              {[
                ['Двухфакторная аутентификация', 'Включена', true],
                ['Вход по Face ID', 'На этом устройстве', true],
                ['Резервные коды', '10 кодов', false],
              ].map(([title, sub, ok]) => (
                <div key={title as string} className={shared.kvRow}>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-2)', marginTop: 2 }}>{sub}</div>
                  </div>
                  {ok
                    ? <Icon name="shield" size={18} style={{ color: 'var(--success)' }} />
                    : <Icon name="chev" size={16} style={{ color: 'var(--text-3)' }} />}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className={styles.logout}>
              <div className={styles.logoutMain}>
                <div className={styles.logoutTitle}>Выйти из аккаунта</div>
                <p className={styles.logoutText}>Все несохранённые изменения пропадут.</p>
              </div>
              <button type="button" className={styles.logoutBtn} onClick={() => { void logout() }}>Выйти</button>
            </div>
          </Card>
        </>
      }
    >
      <div className={styles.layout}>
        <nav className={styles.nav} aria-label="Разделы настроек">
          {TABS.map(t => (
            <button key={t.id} className={`${styles.navItem} ${tab === t.id ? styles.navOn : ''}`}
              aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
              <Icon name={t.icon} size={17} />
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <div className={styles.content}>
          {tab === 'profile' && (
            <Card>
              <CardHead title="Профиль" />
              <div className={styles.profile}>
                {avatar
                  ? <img className={styles.avatar} src={avatar} alt="Фото профиля" />
                  : <span className={styles.avatar}>{(name || 'АС').split(' ').map(w => w[0]).slice(0, 2).join('')}</span>}
                <input ref={fileRef} type="file" accept="image/*" hidden
                  onChange={e => pickAvatar(e.target.files?.[0])} />
                <Button size="sm" style={{ marginLeft: 'auto' }}
                  onClick={() => fileRef.current?.click()}>Загрузить фото</Button>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 650 }}>{name || 'Без имени'}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-2)' }}>{email}</div>
                </div>
              </div>
              {failed && <ErrorState message="Настройки не загрузились." onRetry={load} />}
              {!failed && !user && <Skeleton rows={2} height={42} />}
              <div className={styles.form}>
                <Field label="Имя"><input className={styles.input} value={name} onChange={e => setName(e.target.value)} aria-label="Имя" /></Field>
                <Field label="Электронная почта">
                  <input className={styles.input} type="email" value={email} aria-label="Электронная почта"
                    onChange={e => setEmail(e.target.value)} />
                </Field>
              </div>
              {formError && <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 10 }} role="alert">{formError}</div>}
              <Button variant="primary" style={{ marginTop: 16 }} onClick={() => void save()} disabled={saving}>
                {saving ? 'Сохраняем…' : saved ? 'Сохранено' : 'Сохранить изменения'}
              </Button>
            </Card>
          )}

          {tab === 'main' && (
            <Card>
              <CardHead title="Основные" />
              <div className={styles.rows}>
                <div className={shared.kvRow}>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>Уведомления</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-2)', marginTop: 2 }}>Push и письма о тратах</div>
                  </div>
                  <Toggle on={notifications} label="Уведомления"
                    onClick={() => update({ notifications: !notifications })} />
                </div>
                <div className={shared.kvRow}>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>Начало месяца</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-2)', marginTop: 2 }}>Влияет на расчёт бюджетов</div>
                  </div>
                  <div style={{ width: 132 }}>
                    <Select size="sm" ariaLabel="Начало месяца" value={String(monthStartDay)}
                      onChange={v => void changeMonthDay(Number(v))}
                      options={[1, 5, 10, 15, 25].map(d => ({ value: String(d), label: `${d} число` }))} />
                  </div>
                </div>
                <div className={shared.kvRow}>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>Валюта</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-2)', marginTop: 2 }}>Отображение сумм</div>
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>₽ · рубль</div>
                </div>
              </div>
            </Card>
          )}

          {tab === 'security' && (
            <Card>
              <CardHead title="Безопасность" />
              <div className={styles.rows}>
                {[
                  ['Двухфакторная аутентификация', 'Код из приложения при входе', 'Включена'],
                  ['Вход по Face ID', 'Быстрый вход на этом устройстве', 'Включён'],
                  ['Резервные коды', 'Одноразовые коды на случай потери доступа', '10 кодов'],
                  ['Активные сеансы', 'Устройства, где открыт аккаунт', '2 устройства'],
                ].map(([title, sub, value]) => (
                  <button key={title} className={styles.row} type="button">
                    <div>
                      <div className={styles.rowTitle}>{title}</div>
                      <div className={styles.rowSub}>{sub}</div>
                    </div>
                    <span className={styles.rowValue}>{value}</span>
                    <Icon name="chev" size={16} style={{ color: 'var(--text-3)' }} />
                  </button>
                ))}
              </div>
              <Button variant="ghost" block style={{ marginTop: 12 }} onClick={() => setPwdOpen(true)}>
                Сменить пароль
              </Button>
              </Card>
          )}

          {tab === 'data' && (
            <Card>
              <CardHead title="Данные" />
              <div className={styles.rows}>
                <button className={styles.row} type="button">
                  <div>
                    <div className={styles.rowTitle}>Экспорт операций</div>
                    <div className={styles.rowSub}>CSV за всё время</div>
                  </div>
                  <Icon name="download" size={18} style={{ color: 'var(--text-2)' }} />
                </button>
                <button className={styles.row} type="button">
                  <div>
                    <div className={styles.rowTitle}>Скачать копию данных</div>
                    <div className={styles.rowSub}>JSON со счетами и операциями</div>
                  </div>
                  <Icon name="download" size={18} style={{ color: 'var(--text-2)' }} />
                </button>
              </div>
              <div className={styles.dangerZone}>
                <div>
                  <div className={styles.rowTitle}>Удалить аккаунт</div>
                  <div className={styles.rowSub}>Все данные будут удалены безвозвратно</div>
                </div>
                <Button variant="danger" size="sm" onClick={() => setDelOpen(true)}>Удалить</Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal open={pwdOpen} title="Сменить пароль" subtitle="Нужен текущий пароль — на случай, если сессию открыли не вы"
        onClose={() => setPwdOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setPwdOpen(false)}>Отмена</Button>
            <Button variant="primary" onClick={changePassword} disabled={pwdSaving}>
              {pwdSaving ? 'Сохраняем…' : 'Сменить пароль'}
            </Button>
          </>
        }>
        <div className={styles.modalForm}>
          <Field label="Текущий пароль">
            <input className={styles.input} type="password" value={pwd.current} autoComplete="current-password"
              aria-label="Текущий пароль" onChange={e => setPwd({ ...pwd, current: e.target.value })} />
          </Field>
          <Field label="Новый пароль" hint="Минимум 8 символов">
            <input className={styles.input} type="password" value={pwd.next} autoComplete="new-password"
              aria-label="Новый пароль" onChange={e => setPwd({ ...pwd, next: e.target.value })} />
          </Field>
          <Field label="Повторите новый пароль">
            <input className={styles.input} type="password" value={pwd.repeat} autoComplete="new-password"
              aria-label="Повторите новый пароль" onChange={e => setPwd({ ...pwd, repeat: e.target.value })} />
          </Field>
          {pwdError && <div className={styles.formError} role="alert">{pwdError}</div>}
        </div>
      </Modal>

      <Modal open={delOpen} title="Удалить аккаунт" width={520}
        subtitle="Действие необратимо: счета, операции, бюджеты и цели исчезнут"
        onClose={() => setDelOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDelOpen(false)}>Отмена</Button>
            <Button variant="danger" onClick={deleteAccount} disabled={delBusy}>
              {delBusy ? 'Удаляем…' : 'Удалить аккаунт'}
            </Button>
          </>
        }>
        <div className={styles.modalForm}>
          <div className={styles.delNote}>
            Демонстрационный аккаунт удалить нельзя — на нём держится стенд.
            Для обычного аккаунта нужно написать слово УДАЛИТЬ.
          </div>
          <Field label="Подтверждение">
            <input className={styles.input} value={delWord} aria-label="Подтверждение удаления"
              placeholder="УДАЛИТЬ" onChange={e => setDelWord(e.target.value)} />
          </Field>
          {delError && <div className={styles.formError} role="alert">{delError}</div>}
        </div>
      </Modal>
    </Page>
  )
}
