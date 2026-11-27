import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge, Progress } from './primitives'
import styles from './primitives.module.css'

describe('Badge', () => {
  it('рендерит текст и светлый тон по умолчанию', () => {
    render(<Badge>Новая</Badge>)
    const badge = screen.getByText('Новая')
    expect(badge).toHaveClass(styles.badge)
    expect(badge).toHaveClass(styles.badge_light)
    expect(badge).not.toHaveClass(styles.badge_accent)
  })

  it('переключает тон через проп', () => {
    render(<Badge tone="accent">Цель</Badge>)
    const badge = screen.getByText('Цель')
    expect(badge).toHaveClass(styles.badge_accent)
    expect(badge).not.toHaveClass(styles.badge_light)
  })
})

describe('Progress', () => {
  it('отдаёт роль progressbar и aria-значения', () => {
    render(<Progress value={42} />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '42')
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
  })

  it('зажимает значение в диапазон 0..100', () => {
    const { rerender } = render(<Progress value={180} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')

    rerender(<Progress value={-20} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  })

  it('передаёт ширину и тон заливке', () => {
    render(<Progress value={25} tone="warning" height={12} />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveStyle({ height: '12px' })

    const fill = bar.firstElementChild as HTMLElement
    expect(fill).toHaveClass(styles.fill_warning)
    expect(fill).not.toHaveClass(styles.fill_accent)
    expect(fill.style.getPropertyValue('--p')).toBe('0.25')
  })

  it('по умолчанию использует акцентный тон и высоту 8 px', () => {
    render(<Progress value={0} />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveStyle({ height: '8px' })
    expect(bar.firstElementChild).toHaveClass(styles.fill_accent)
  })
})
