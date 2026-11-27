import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/auth-context'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Logo } from '../../components/layout/Logo'
import { Field } from '../../components/ui/primitives'
import styles from './onboarding.module.css'

type Mode = 'login' | 'register'

export function OnboardingPage() {
  const { login, register, error } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('login')
  /* На мобильных макет начинается с промо-экрана: форма входа — второй шаг. */
  const [step, setStep] = useState<'promo' | 'auth'>('promo')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('demo@balans.ru')
  const [password, setPassword] = useState('demo1234')
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)

  const emailError = !/^[^@\s]+@[^@\s]+\.[a-zа-я]{2,}$/i.test(email) ? 'Введите корректную почту' : ''
  const passError = password.length < 6 ? 'Минимум 6 символов' : ''
  const valid = !emailError && !passError && (mode === 'login' || name.trim().length > 1)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!valid) return
    setBusy(true)
    const ok = mode === 'login' ? await login(email, password) : await register(name, email, password)
    setBusy(false)
    if (ok) navigate('/app', { replace: true })
  }

  return (
    <div className={styles.page} data-step={step}>
      <section className={styles.promo}>
        <div className={styles.logo}>
          <Logo size={36} />
        </div>

        <div className={styles.promoBody}>
          <h1 className={styles.h1}>Финансы <br />под контролем</h1>
          <p className={styles.lead}>
            Учёт расходов, бюджеты по категориям, цели накоплений и аналитика — в одном приложении.
            Данные с карт и счетов собираются автоматически.
          </p>

          <div className={styles.art}>
            <div className={styles.card}>
              <div className={styles.cardTop}>
                <span className={styles.cardBrand}>VISA</span>
                <span className={styles.cardChip}>Дебетовая</span>
              </div>
              <div className={styles.cardNum}>•••• 4021</div>
              <div className={styles.cardBottom}>
                <span>А. СИДОРОВ</span><span>12/27</span>
              </div>
            </div>
            <div className={styles.artRight}>
              <span className={styles.currencyTile} aria-hidden="true">₽</span>
              <div className={styles.bars} aria-hidden="true">
                {[38, 52, 44, 70, 88, 100].map((h, i) => (
                  <i key={i} style={{ height: `${h}%`, background: i < 2 ? 'var(--border-2)' : 'var(--accent)' }} />
                ))}
              </div>
            </div>
          </div>

          <span className={styles.accentDash} aria-hidden="true" />

          <ul className={styles.benefits}>
            {[
              ['shield', 'Банковский уровень защиты', 'Данные шифруются, доступ по PIN и Face ID'],
              ['chart', 'Аналитика без таблиц', 'Расходы по категориям и динамика за год'],
              ['target', 'Цели, которые достигаются', 'Накопления с автопополнением и прогнозом'],
            ].map(([icon, title, text]) => (
              <li key={title} className={styles.benefit}>
                <span className={styles.benefitIcon}><Icon name={icon as 'shield'} size={18} /></span>
                <div>
                  <div className={styles.benefitTitle}>{title}</div>
                  <div className={styles.benefitText}>{text}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.mobileCta}>
          <Button variant="primary" size="lg" block onClick={() => { setMode('register'); setStep('auth') }}>
            Создать аккаунт
          </Button>
          <Button size="lg" block onClick={() => { setMode('login'); setStep('auth') }}>
            У меня есть аккаунт
          </Button>
        </div>

        <div className={styles.copy}>© 2026 FinTrack · Финансовый трекер</div>
      </section>

      <section className={styles.auth}>
        <button type="button" className={styles.mobileBack} onClick={() => setStep('promo')}>
          <Icon name="chev" size={14} style={{ transform: 'rotate(180deg)' }} /> Назад
        </button>
        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <div>
            <h2 className={styles.formTitle}>{mode === 'login' ? 'Вход в аккаунт' : 'Создать аккаунт'}</h2>
            <p className={styles.formLead}>
              {mode === 'login' ? 'Продолжите с почтой и паролем' : 'Три поля — и можно вести бюджет'}
            </p>
          </div>

          <div className={styles.tabs} role="tablist">
            {(['login', 'register'] as Mode[]).map(m => (
              <button key={m} type="button" role="tab" aria-selected={mode === m}
                className={`${styles.tab} ${mode === m ? styles.tabOn : ''}`}
                onClick={() => setMode(m)}>
                {m === 'login' ? 'Вход' : 'Регистрация'}
              </button>
            ))}
          </div>

          {mode === 'register' && (
            <Field label="Имя" error={touched && name.trim().length < 2 ? 'Как к вам обращаться?' : ''}>
              <input className={styles.input} value={name} onChange={e => setName(e.target.value)}
                placeholder="Алексей Сидоров" autoComplete="name" />
            </Field>
          )}

          <Field label="Электронная почта" error={touched ? emailError : ''}>
            <input className={styles.input} type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@mail.ru" autoComplete="email" />
          </Field>

          <Field label="Пароль" error={touched ? passError : ''}>
            <input className={styles.input} type="password" value={password}
              onChange={e => setPassword(e.target.value)} placeholder="Минимум 6 символов"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </Field>

          <div className={styles.hintRow}>
            <span>Демо-доступ: demo@balans.ru / demo1234</span>
            <button type="button" className={styles.linkBtn}>Забыли пароль?</button>
          </div>

          {error && <div className={styles.formError} role="alert">{error}</div>}

          <Button type="submit" variant="primary" size="lg" block disabled={busy}>
            {busy ? 'Проверяем…' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}
          </Button>

          <p className={styles.terms}>
            Продолжая, вы принимаете условия сервиса и политику обработки персональных данных
          </p>
        </form>
      </section>
    </div>
  )
}
