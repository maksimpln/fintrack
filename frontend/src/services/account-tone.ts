import type { Account } from '../interfaces/domain'

/** Цветовая метка счёта: за счёт неё карты различаются в списках и селекторах. */
export type AccountTone = 'ink' | 'brand' | 'accent' | 'muted'

const CARD_TONES: AccountTone[] = ['accent', 'brand', 'ink']

/**
 * Тон стабилен для одного и того же счёта: считается от маски карты,
 * поэтому «•• 4021» всегда одного цвета, и его можно узнать с одного взгляда.
 */
export function accountTone(account: Pick<Account, 'kind' | 'last4' | 'id'>): AccountTone {
  if (account.kind === 'savings') return 'brand'
  if (account.kind === 'cash') return 'muted'
  const key = account.last4 ?? account.id
  let sum = 0
  for (const ch of key) sum += ch.charCodeAt(0)
  return CARD_TONES[sum % CARD_TONES.length]
}

export function accountKindLabel(account: Pick<Account, 'kind'>): string {
  if (account.kind === 'card') return 'Карта'
  if (account.kind === 'savings') return 'Накопительный'
  return 'Наличные'
}

/**
 * «Карта · Т-Банк · •• 4021» — вторая строка в списках и опциях селектора.
 * Маску не дублируем, если она уже есть в названии счёта.
 */
export function accountHint(account: Pick<Account, 'bank' | 'last4' | 'name' | 'kind'>): string {
  const mask = account.last4 && !account.name.includes(account.last4) ? `•• ${account.last4}` : null
  return [accountKindLabel(account), account.bank, mask].filter(Boolean).join(' · ')
}

/**
 * Буква на плашке: у карты — платёжная система (Visa → V, МИР → М),
 * у остальных счетов — банк. Банк и маска остаются в подписи.
 */
export function accountInitial(account: Pick<Account, 'bank' | 'name' | 'kind'>): string {
  const source = account.kind === 'card' ? account.name : (account.bank ?? account.name)
  return (source.trim() || 'С').slice(0, 1).toUpperCase()
}
