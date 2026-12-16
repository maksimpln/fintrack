/* Форматирование денег и дат. */

export const money = (kopecks) => {
  const value = kopecks / 100
  return value.toLocaleString('ru-RU', { maximumFractionDigits: 0 }) + ' ₽'
}

export const signedMoney = (kopecks, kind = 'expense') =>
  (kind === 'income' ? '+' : '−') + money(kopecks)

const MONTHS = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
]

const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

export const dayMonth = (isoDate) => {
  const date = new Date(isoDate)
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`
}

export const monthShort = (date) => MONTHS_SHORT[new Date(date).getMonth()]

export const monthTitle = (date) => {
  const value = new Date(date)
  return `${MONTHS[value.getMonth()][0].toUpperCase()}${MONTHS[value.getMonth()].slice(1)} ${value.getFullYear()}`
}

export const plural = (count, forms) => {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}
