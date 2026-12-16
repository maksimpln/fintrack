import { describe, expect, it } from 'vitest'
import { amount, money, parseMoney, percent } from './money'

/* Intl для ru-RU разделяет разряды неразрывным пробелом (U+00A0),
   а между суммой и знаком рубля в money() стоит обычный пробел. */
const NBSP = '\u00A0'
const MINUS = '\u2212'

describe('money', () => {
  it('переводит копейки в рубли с разделителями разрядов', () => {
    expect(money(120000)).toBe(`1${NBSP}200 ₽`)
    expect(money(123456)).toBe(`1${NBSP}235 ₽`)
  })

  it('округляет копейки до рублей', () => {
    expect(money(150)).toBe('2 ₽')
    expect(money(149)).toBe('1 ₽')
  })

  it('не теряет знак у отрицательных сумм', () => {
    expect(money(-123456)).toBe(`${MINUS} 1${NBSP}235 ₽`)
    expect(money(-1)).toBe(`${MINUS} 0 ₽`)
  })

  it('возвращает ноль без знака', () => {
    expect(money(0)).toBe('0 ₽')
    expect(money(0, true)).toBe('0 ₽')
  })

  it('с withSign ставит плюс только для положительных сумм', () => {
    expect(money(1500, true)).toBe('+ 15 ₽')
    expect(money(-1500, true)).toBe(`${MINUS} 15 ₽`)
  })
})

describe('amount', () => {
  it('округляет копейки до рублей и отбрасывает знак', () => {
    expect(amount(284560)).toBe(`2${NBSP}846`)
    expect(amount(-123456)).toBe(`1${NBSP}235`)
    expect(amount(99)).toBe('1')
    expect(amount(0)).toBe('0')
  })
})

describe('parseMoney', () => {
  it('разбирает сумму с пробелами и запятой', () => {
    expect(parseMoney('1 240,50')).toBe(124050)
    expect(parseMoney('0,99')).toBe(99)
    expect(parseMoney('12.5')).toBe(1250)
  })

  it('возвращает null для невалидного ввода', () => {
    expect(parseMoney('')).toBeNull()
    expect(parseMoney('12,345')).toBeNull()
    expect(parseMoney('12,34,5')).toBeNull()
    expect(parseMoney('1 000 ₽')).toBeNull()
    expect(parseMoney('-5')).toBeNull()
  })
})

describe('percent', () => {
  it('считает долю с округлением', () => {
    expect(percent(50, 200)).toBe(25)
    expect(percent(1, 3)).toBe(33)
  })

  it('не делит на ноль', () => {
    expect(percent(0, 0)).toBe(0)
    expect(percent(500, 0)).toBe(0)
  })

  it('ограничивает сверху сотней процентов', () => {
    expect(percent(150, 100)).toBe(100)
    expect(percent(100, 100)).toBe(100)
  })

  it('снизу не ограничивает — отрицательная доля остаётся отрицательной', () => {
    expect(percent(-10, 100)).toBe(-10)
  })
})
