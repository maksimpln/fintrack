/** Стартовый справочник категорий: создаётся при регистрации и в демо-данных. */
export const DEFAULT_CATEGORIES = [
  { name: 'Супермаркеты', icon: 'cart', kind: 'expense' as const },
  { name: 'Транспорт', icon: 'bus', kind: 'expense' as const },
  { name: 'Покупки', icon: 'wallet', kind: 'expense' as const },
  { name: 'Здоровье', icon: 'heart', kind: 'expense' as const },
  { name: 'Кафе и рестораны', icon: 'cup', kind: 'expense' as const },
  { name: 'Подписки', icon: 'music', kind: 'expense' as const },
  { name: 'Дом и ЖКУ', icon: 'home', kind: 'expense' as const },
  { name: 'Развлечения', icon: 'star', kind: 'expense' as const },
  { name: 'Доходы', icon: 'arrow-down', kind: 'income' as const },
]
