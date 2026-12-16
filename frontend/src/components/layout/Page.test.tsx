import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Page, Stack } from './Page'
import styles from './Page.module.css'

describe('Page', () => {
  it('рендерит заголовок и правый рельс без роутера', () => {
    render(
      <Page rail={<div>Сводка за месяц</div>}>
        <h1>Главная</h1>
      </Page>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Главная' })).toBeInTheDocument()

    const rail = screen.getByRole('complementary', { name: 'Сводка' })
    expect(within(rail).getByText('Сводка за месяц')).toBeInTheDocument()
  })

  it('без рельса включает одноколоночную сетку', () => {
    const { container } = render(
      <Page>
        <span>Контент</span>
      </Page>,
    )

    const grid = container.firstElementChild as HTMLElement
    expect(grid).toHaveClass(styles.grid)
    expect(grid).toHaveClass(styles.single)
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  })

  it('с рельсом оставляет двухколоночную сетку', () => {
    const { container } = render(
      <Page rail={<span>Рельс</span>}>
        <span>Контент</span>
      </Page>,
    )

    const grid = container.firstElementChild as HTMLElement
    expect(grid).toHaveClass(styles.grid)
    expect(grid).not.toHaveClass(styles.single)
  })
})

describe('Stack', () => {
  it('складывает детей в колонку с заданным отступом', () => {
    const { container } = render(
      <Stack gap={12}>
        <span>Первый</span>
        <span>Второй</span>
      </Stack>,
    )

    const stack = container.firstElementChild as HTMLElement
    expect(stack).toHaveClass(styles.stack)
    expect(stack).toHaveStyle({ gap: '12px' })
    expect(stack.children).toHaveLength(2)
  })

  it('по умолчанию использует отступ 20 px', () => {
    const { container } = render(
      <Stack>
        <span>Один</span>
      </Stack>,
    )

    expect(container.firstElementChild).toHaveStyle({ gap: '20px' })
  })
})
