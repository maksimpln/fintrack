import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'
import { Chip } from './primitives'

describe('Button', () => {
  it('вызывает обработчик клика', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Сохранить</Button>)

    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('недоступная кнопка не кликается', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Удалить
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Удалить' })
    expect(button).toBeDisabled()

    await user.click(button)

    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('Chip', () => {
  it('сообщает выбранное состояние через aria-pressed', () => {
    const { rerender } = render(<Chip active>Расходы</Chip>)
    const chip = screen.getByRole('button', { name: 'Расходы' })
    expect(chip).toHaveAttribute('aria-pressed', 'true')

    rerender(<Chip active={false}>Расходы</Chip>)
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it('вызывает обработчик по клику', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Chip onClick={onClick}>Доходы</Chip>)

    await user.click(screen.getByRole('button', { name: 'Доходы' }))

    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
