/* Небольшой набор примитивов: кнопки, поля, карточки, модалка, прогресс. */
import { createContext, useContext, useEffect } from 'react'

export function Button({ variant = 'default', size, className = '', ...props }) {
  const classes = [
    'btn',
    variant === 'primary' ? 'btn-primary' : '',
    variant === 'ghost' ? 'btn-ghost' : '',
    variant === 'danger' ? 'btn-danger' : '',
    size === 'sm' ? 'btn-sm' : '',
    className,
  ].filter(Boolean).join(' ')
  return <button type="button" className={classes} {...props} />
}

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="card-head">
          <h2 className="card-title">{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="small muted">{hint}</span> : null}
    </label>
  )
}

export function Input({ invalid, ...props }) {
  return <input className={`input ${invalid ? 'invalid' : ''}`} {...props} />
}

export function Select({ invalid, children, ...props }) {
  return (
    <select className={`select ${invalid ? 'invalid' : ''}`} {...props}>
      {children}
    </select>
  )
}

export function Progress({ value, warn = 60, over = 100 }) {
  const percent = Math.min(100, Math.round(value * 100))
  const tone = percent >= over ? 'over' : percent >= warn ? 'warn' : ''
  return (
    <div className={`progress ${tone}`} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${percent}%` }} />
    </div>
  )
}

const ModalContext = createContext(null)
export const useModal = () => useContext(ModalContext)

export function Modal({ title, onClose, children, footer }) {
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="backdrop" role="dialog" aria-modal="true" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose?.()
    }}>
      <div className="modal">
        <div className="modal-head">
          <h2 className="modal-title">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Закрыть">Закрыть</Button>
        </div>
        {children}
        {footer && <div className="modal-actions">{footer}</div>}
      </div>
    </div>
  )
}

export function Empty({ title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-title">{title}</div>
      {text && <div className="small">{text}</div>}
      {action && <div style={{ marginTop: 14 }}>{action}</div>}
    </div>
  )
}

export function Notice({ error, children }) {
  return <div className={`notice ${error ? 'notice-error' : ''}`}>{children}</div>
}

export function ConfirmDialog({ title, text, confirmLabel = 'Удалить', onConfirm, onClose }) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={(
        <>
          <Button onClick={onClose}>Отмена</Button>
          <Button variant="danger" onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</Button>
        </>
      )}
    >
      <div className="small">{text}</div>
    </Modal>
  )
}
