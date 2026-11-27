import type { Account } from '../interfaces/domain'

/**
 * Банки в дизайне FinTrack. Цвета — ассоциации банка (на градиенте карты),
 * логотип рисуем сам: цветной квадрат с буквой + короткое имя. Логотипы банков
 * не копируем, это узнаваемость, а не ребрендинг.
 */
export interface BankProfile {
  slug: string
  name: string
  short: string
  mark: string
  gradient: [string, string]
  ink: 'light' | 'dark'
  markBg: string
  markInk: string
}

const BANKS: BankProfile[] = [
  {
    slug: 'tbank', name: 'Т-Банк', short: 'БАНК', mark: 'Т',
    gradient: ['#333333', '#171717'], ink: 'light', markBg: '#FFDD2D', markInk: '#1A1A1A',
  },
  {
    slug: 'sber', name: 'Сбербанк', short: 'СБЕР', mark: 'С',
    gradient: ['#0C8648', '#0E7A2A'], ink: 'light', markBg: '#21A038', markInk: '#FFFFFF',
  },
  {
    slug: 'alfa', name: 'Альфа-Банк', short: 'АЛЬФА', mark: 'А',
    gradient: ['#E0211F', '#A8160F'], ink: 'light', markBg: '#EF3124', markInk: '#FFFFFF',
  },
  {
    slug: 'ozon', name: 'Озон Банк', short: 'ОЗОН', mark: 'О',
    gradient: ['#005BFF', '#003CC4'], ink: 'light', markBg: '#005BFF', markInk: '#FFFFFF',
  },
  {
    slug: 'vtb', name: 'ВТБ', short: 'ВТБ', mark: 'В',
    gradient: ['#0A2896', '#061A63'], ink: 'light', markBg: '#0A2896', markInk: '#FFFFFF',
  },
  {
    slug: 'raif', name: 'Райффайзен', short: 'РАЙФ', mark: 'Р',
    gradient: ['#FFE600', '#F2C200'], ink: 'dark', markBg: '#FFE600', markInk: '#1A1A1A',
  },
]

export const UNKNOWN_BANK: BankProfile = {
  slug: 'unknown', name: 'Без банка', short: 'СЧЁТ', mark: 'С',
  gradient: ['#3F3F46', '#27272A'], ink: 'light', markBg: '#D4D4D8', markInk: '#27272A',
}

const ALIASES: Record<string, string> = {
  'т-банк': 'tbank', 'тбанк': 'tbank', 'тинькофф': 'tbank', 'tinkoff': 'tbank', 't-bank': 'tbank',
  'сбер': 'sber', 'сбербанк': 'sber', 'sberbank': 'sber', 'sber': 'sber',
  'альфа': 'alfa', 'альфа-банк': 'alfa', 'alfa': 'alfa', 'alfa-bank': 'alfa',
  'озон': 'ozon', 'озон банк': 'ozon', 'ozon': 'ozon', 'ozon bank': 'ozon',
  'втб': 'vtb', 'vtb': 'vtb',
  'райф': 'raif', 'райффайзен': 'raif', 'raiffeisen': 'raif',
}

export function resolveBank(bank?: string | null): BankProfile {
  const key = (bank ?? '').trim().toLowerCase().replace(/\s+/g, ' ')
  if (!key) return UNKNOWN_BANK
  return BANKS.find(b => b.slug === ALIASES[key]) ?? UNKNOWN_BANK
}

export function bankOf(account: Pick<Account, 'bank'>): BankProfile {
  return resolveBank(account.bank)
}

/** Платёжная система по названию счёта (в демо-данных она в имени: «Visa •• 4021»). */
export function paymentSystem(account: Pick<Account, 'name' | 'kind'>): 'visa' | 'mir' | 'mastercard' | null {
  if (account.kind !== 'card') return null
  const n = account.name.toLowerCase()
  if (n.includes('visa')) return 'visa'
  if (n.includes('мир') || n.includes('mir')) return 'mir'
  if (n.includes('master')) return 'mastercard'
  return null
}
