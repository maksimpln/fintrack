/** «Алексей Сидоров» → «А. СИДОРОВ» — как на пластике. */
export function holderName(fullName?: string | null): string {
  if (!fullName) return ''
  const [first, ...rest] = fullName.trim().split(/\s+/)
  if (!first) return ''
  const surname = rest.join(' ').toUpperCase()
  return surname ? `${first.slice(0, 1).toUpperCase()}. ${surname}` : first.toUpperCase()
}
