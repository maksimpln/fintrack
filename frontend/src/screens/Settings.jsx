/* Настройки: профиль, параметры, сброс демо-данных. */
import { useState } from 'react'
import {
  logout, resetData, updateProfile, updateSettings, useStore,
} from '../data/store.js'
import { Button, Card, ConfirmDialog, Field, Input, Notice, Select } from '../components/ui.jsx'

export function SettingsScreen() {
  const data = useStore()
  const [profile, setProfile] = useState({ name: data.user?.name || '', email: data.user?.email || '' })
  const [saved, setSaved] = useState(false)
  const [confirming, setConfirming] = useState(false)

  return (
    <div className="stack">
      <Card title="Профиль">
        <div className="form-grid">
          <Field label="Имя">
            <Input value={profile.name} onChange={(event) => setProfile((previous) => ({ ...previous, name: event.target.value }))} />
          </Field>
          <Field label="Почта">
            <Input
              type="email"
              value={profile.email}
              onChange={(event) => setProfile((previous) => ({ ...previous, email: event.target.value }))}
            />
          </Field>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 16, alignItems: 'center' }}>
          <Button
            variant="primary"
            onClick={() => {
              updateProfile(profile)
              setSaved(true)
              window.setTimeout(() => setSaved(false), 2500)
            }}
          >
            Сохранить профиль
          </Button>
          {saved && <span className="small muted">Сохранено в памяти браузера</span>}
        </div>
      </Card>

      <Card title="Параметры расчёта">
        <div className="form-grid">
          <Field label="Валюта">
            <Select
              value={data.settings.currency}
              onChange={(event) => updateSettings({ currency: event.target.value })}
            >
              <option value="₽">Рубль, ₽</option>
              <option value="$">Доллар, $</option>
              <option value="€">Евро, €</option>
            </Select>
          </Field>
          <Field label="Месяц начинается">
            <Select
              value={String(data.settings.monthStart)}
              onChange={(event) => updateSettings({ monthStart: Number(event.target.value) })}
            >
              <option value="1">1-го числа</option>
              <option value="10">10-го числа (день зарплаты)</option>
              <option value="25">25-го числа</option>
            </Select>
          </Field>
        </div>
        <div style={{ marginTop: 14 }}>
          <label className="small" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={data.settings.notifications}
              onChange={(event) => updateSettings({ notifications: event.target.checked })}
            />
            Показывать уведомления о событиях
          </label>
        </div>
      </Card>

      <Card title="Данные демо-версии">
        <Notice>
          Всё хранится в памяти браузера: перезагрузка страницы возвращает демонстрационный
          набор, а второе устройство начнёт с тех же данных и не увидит ваших правок.
        </Notice>
        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <Button variant="danger" onClick={() => setConfirming(true)}>Сбросить данные</Button>
          <Button onClick={logout}>Выйти из аккаунта</Button>
        </div>
      </Card>

      {confirming && (
        <ConfirmDialog
          title="Сбросить демо-данные?"
          text="Все изменения в памяти браузера будут потеряны, вернётся исходный набор счетов, операций и целей."
          confirmLabel="Сбросить"
          onConfirm={resetData}
          onClose={() => setConfirming(false)}
        />
      )}
    </div>
  )
}
