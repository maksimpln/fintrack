/* Вход: простая проверка полей по данным, заложенным в моки. Токенов нет. */
import { useState } from 'react'
import { login, useStore } from '../data/store.js'
import { Button, Field, Input, Notice } from '../components/ui.jsx'

export function LoginScreen() {
  const { users } = useStore()
  const demo = users[0]
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState(false)

  const submit = (event) => {
    event.preventDefault()
    setTouched(true)
    const result = login(email, password)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
  }

  const onChange = (setter) => (event) => {
    setter(event.target.value)
    if (touched) setErrors({})
  }

  return (
    <div className="auth">
      <aside className="auth-aside">
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand-mark">F</span>
          <span className="brand-name" style={{ color: '#fff' }}>FinTrack</span>
        </div>
        <h1>Финансы под контролем</h1>
        <p>
          Операции, бюджеты по категориям, цели накоплений и аналитика в одном
          приложении. Демонстрационная версия работает без сервера: данные живут
          в памяти браузера.
        </p>
        <ul className="auth-points">
          <li>Свободная сумма до зарплаты на главной</li>
          <li>Создание, изменение и удаление операций</li>
          <li>Лимиты по категориям и прогресс целей</li>
        </ul>
      </aside>

      <main className="auth-main">
        <form className="auth-card" onSubmit={submit} noValidate>
          <div>
            <h2>Вход в приложение</h2>
            <div className="small muted">Введите почту и пароль демо-пользователя</div>
          </div>

          {errors.form && <Notice error>{errors.form}</Notice>}

          <Field label="Электронная почта" error={errors.email}>
            <Input
              type="email"
              autoComplete="username"
              placeholder="you@mail.ru"
              value={email}
              invalid={Boolean(errors.email)}
              onChange={onChange(setEmail)}
            />
          </Field>

          <Field label="Пароль" error={errors.password}>
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="Минимум 6 символов"
              value={password}
              invalid={Boolean(errors.password)}
              onChange={onChange(setPassword)}
            />
          </Field>

          <Button variant="primary" type="submit">Войти</Button>

          <div className="hint-box">
            Демо-доступ: <strong>{demo.email}</strong> / <strong>{demo.password}</strong>
            <div style={{ marginTop: 6 }}>
              Пароль можно ввести неверно — форма покажет ошибку проверки.
            </div>
          </div>
        </form>
      </main>
    </div>
  )
}
