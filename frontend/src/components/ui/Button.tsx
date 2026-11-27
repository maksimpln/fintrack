import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './Button.module.css'

type Variant = 'primary' | 'accent' | 'ghost' | 'quiet' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  block?: boolean
}

export function Button({
  variant = 'ghost', size = 'md', icon, block, children, className = '', ...rest
}: Props) {
  return (
    <button
      className={[styles.btn, styles[variant], styles[size], block ? styles.block : '', className].join(' ')}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
