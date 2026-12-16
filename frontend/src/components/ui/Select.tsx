import {
  useCallback, useEffect, useId, useLayoutEffect, useRef, useState,
  type KeyboardEvent, type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'
import styles from './Select.module.css'

export interface SelectOption {
  value: string
  label: string
  hint?: string
  icon?: ReactNode
  trailing?: ReactNode
}

interface SelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  ariaLabel: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  placeholder?: string
  className?: string
}

const POPUP_GAP = 6
const POPUP_MAX = 288

/**
 * Селектор в стиле интерфейса вместо нативного <select>: свой список,
 * клавиатура (стрелки, Home/End, Enter, Esc), ARIA listbox и богатые опции
 * (плашка счёта, подпись банка, сумма справа).
 */
export function Select({
  value, onChange, options, ariaLabel, size = 'md', disabled, placeholder = 'Не выбрано', className = '',
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [box, setBox] = useState<{ left: number; top: number; width: number } | null>(null)
  const [above, setAbove] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = `${useId()}-listbox`
  const selected = options.find(o => o.value === value)

  const measure = useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    // высота опции с подписью примерно 52 px, без подписи 44 px
    const estimate = Math.min(options.length * 52 + 8, POPUP_MAX)
    const openUp = r.bottom + POPUP_GAP + estimate > window.innerHeight && r.top > estimate
    setAbove(openUp)
    setBox({
      left: r.left,
      top: openUp ? Math.max(POPUP_GAP, r.top - POPUP_GAP - POPUP_MAX) : r.bottom + POPUP_GAP,
      width: r.width,
    })
  }, [options.length])

  // после отрисовки уточняем позицию по реальной высоте списка
  useLayoutEffect(() => {
    if (!open || !box || !listRef.current || !triggerRef.current) return
    const height = listRef.current.getBoundingClientRect().height
    const r = triggerRef.current.getBoundingClientRect()
    const top = above
      ? Math.max(POPUP_GAP, r.top - POPUP_GAP - height)
      : Math.min(window.innerHeight - POPUP_GAP - height, r.bottom + POPUP_GAP)
    if (Math.abs(top - box.top) > 1) setBox({ ...box, top })
  }, [open, box, above])

  const openList = useCallback(() => {
    if (disabled) return
    measure()
    setActive(Math.max(0, options.findIndex(o => o.value === value)))
    setOpen(true)
  }, [disabled, measure, options, value])

  const close = useCallback((focusBack = true) => {
    setOpen(false)
    if (focusBack) triggerRef.current?.focus()
  }, [])

  const choose = useCallback((index: number) => {
    const option = options[index]
    if (!option) return
    onChange(option.value)
    close()
  }, [close, onChange, options])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (triggerRef.current?.contains(target) || listRef.current?.contains(target)) return
      close(false)
    }
    const onViewportChange = () => measure()
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('scroll', onViewportChange, true)
    window.addEventListener('resize', onViewportChange)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('scroll', onViewportChange, true)
      window.removeEventListener('resize', onViewportChange)
    }
  }, [open, close, measure])

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.children[active] as HTMLElement | undefined
    node?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'Tab') { if (open) close(false); return }
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        openList()
      }
      return
    }
    if (e.key === 'Escape') { e.preventDefault(); close(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(options.length - 1, a + 1)); return }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(0, a - 1)); return }
    if (e.key === 'Home') { e.preventDefault(); setActive(0); return }
    if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1); return }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active) }
  }

  return (
    <div className={`${styles.wrap} ${className}`}>
      <button
        type="button"
        ref={triggerRef}
        className={`${styles.trigger} ${styles[size]}`}
        disabled={disabled}
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
      >
        {selected?.icon}
        <span className={styles.value}>
          <span className={styles.label}>{selected?.label ?? placeholder}</span>
          {selected?.hint && <span className={styles.triggerHint}>{selected.hint}</span>}
        </span>
        {selected?.trailing && <span className={styles.triggerTrail}>{selected.trailing}</span>}
        <Icon name="chev" size={14} className={styles.chev} />
      </button>

      {open && box && createPortal(
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          className={styles.popup}
          style={{ left: box.left, top: box.top, width: Math.max(box.width, 180) }}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option.value === value}
              className={`${styles.option} ${index === active ? styles.optionActive : ''}`}
              onMouseEnter={() => setActive(index)}
              onMouseDown={e => e.preventDefault()}
              onClick={() => choose(index)}
            >
              {option.icon}
              <span className={styles.optionMain}>
                <span className={styles.optionLabel}>{option.label}</span>
                {option.hint && <span className={styles.optionHint}>{option.hint}</span>}
              </span>
              {option.trailing && <span className={styles.optionTrail}>{option.trailing}</span>}
              {option.value === value && <Icon name="check" size={15} className={styles.check} />}
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </div>
  )
}
