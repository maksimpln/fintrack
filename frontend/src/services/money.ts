const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

/** Копейки → «284 560 ₽» */
export function money(kopecks: number, withSign = false): string {
  const rub = kopecks / 100
  const body = fmt.format(Math.abs(rub))
  const sign = withSign ? (kopecks > 0 ? '+ ' : kopecks < 0 ? '− ' : '') : rub < 0 ? '− ' : ''
  return `${sign}${body} ₽`
}

/** Копейки → «284 560» без знака валюты */
export function amount(kopecks: number): string {
  return fmt.format(Math.round(Math.abs(kopecks) / 100))
}

/** Строка «1 240,50» → копейки */
export function parseMoney(input: string): number | null {
  const clean = input.replace(/\s/g, '').replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null
  return Math.round(Number(clean) * 100)
}

export function percent(part: number, total: number): number {
  if (!total) return 0
  return Math.min(100, Math.round((part / total) * 100))
}
