/**
 * Палитра категорий из макета FinTrack: цвет — маркер, а не заливка.
 * Оранжевый accent и красный danger заняты действиями и перерасходом,
 * поэтому категории живут в своей палитре.
 */
export interface CategoryPaint {
  color: string
  soft: string
}

const PAINTS: Record<string, CategoryPaint> = {
  grocery: { color: '#16A34A', soft: 'rgba(22, 163, 74, .12)' },
  transport: { color: '#2563EB', soft: 'rgba(37, 99, 235, .12)' },
  shopping: { color: '#7C3AED', soft: 'rgba(124, 58, 237, .12)' },
  health: { color: '#DC2626', soft: 'rgba(220, 38, 38, .10)' },
  cafe: { color: '#F59E0B', soft: 'rgba(245, 158, 11, .14)' },
  subs: { color: '#4F46E5', soft: 'rgba(79, 70, 229, .12)' },
  home: { color: '#0E7490', soft: 'rgba(14, 116, 144, .12)' },
  fun: { color: '#DB2777', soft: 'rgba(219, 39, 119, .12)' },
  income: { color: '#059669', soft: 'rgba(5, 150, 105, .12)' },
  pets: { color: '#A16207', soft: 'rgba(161, 98, 7, .12)' },
  study: { color: '#475569', soft: 'rgba(71, 85, 105, .12)' },
  travel: { color: '#0891B2', soft: 'rgba(8, 145, 178, .12)' },
  other: { color: '#71717A', soft: 'rgba(113, 113, 122, .12)' },
}

const BY_NAME: Array<[RegExp, string]> = [
  [/супермаркет|продукт|магазин/i, 'grocery'],
  [/транспорт|такси|метро/i, 'transport'],
  [/покупк|одежд|техник/i, 'shopping'],
  [/здоров|аптек|медиц/i, 'health'],
  [/кафе|ресторан|кофе/i, 'cafe'],
  [/подписк|сервис/i, 'subs'],
  [/дом|жку|коммунал/i, 'home'],
  [/развлеч|кино|игр/i, 'fun'],
  [/доход|зарплат|преми/i, 'income'],
  [/питом|животн/i, 'pets'],
  [/образован|учёб|учеб|курс/i, 'study'],
  [/путеш|отпуск|отел/i, 'travel'],
]

export function categoryPaint(name: string): CategoryPaint {
  const hit = BY_NAME.find(([re]) => re.test(name))
  return PAINTS[hit?.[1] ?? 'other']
}

const ICONS: Array<[RegExp, string]> = [
  [/супермаркет|продукт|магазин/i, 'cart'],
  [/транспорт|такси|метро/i, 'bus'],
  [/покупк|одежд|техник/i, 'wallet'],
  [/здоров|аптек|медиц/i, 'heart'],
  [/кафе|ресторан|кофе/i, 'cup'],
  [/подписк|сервис/i, 'music'],
  [/дом|жку|коммунал/i, 'home'],
  [/развлеч|кино|игр/i, 'star'],
  [/доход|зарплат|преми/i, 'arrow-down'],
  [/питом|животн/i, 'pets'],
  [/образован|учёб|учеб|курс/i, 'book'],
  [/путеш|отпуск|отел/i, 'plane'],
  [/азс|бензин|топлив/i, 'fuel'],
]

/** Иконка по названию категории — чтобы плитка не превращалась в кошелёк. */
export function categoryIcon(name: string): string {
  return ICONS.find(([re]) => re.test(name))?.[1] ?? 'wallet'
}
