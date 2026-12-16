const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']

export function ruDate(iso: string): string {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

export function ruDateTime(iso: string): string {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${ruDate(iso)}, ${hh}:${mm}`
}

export function monthLabel(iso: string): string {
  const d = new Date(iso)
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function dayPart(iso: string): 'today' | 'yesterday' | 'earlier' {
  const d = new Date(iso)
  const now = new Date()
  const day = 24 * 60 * 60 * 1000
  const diff = Math.floor((+now - +d) / day)
  if (d.toDateString() === now.toDateString()) return 'today'
  if (diff <= 1) return 'yesterday'
  return 'earlier'
}

export const DAY_TITLES: Record<string, string> = {
  today: 'Сегодня', yesterday: 'Вчера', earlier: 'Ранее',
}
