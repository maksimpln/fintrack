/* Демо-данные: то, что «лежит в базе» при первом открытии приложения.
   Всё живёт в памяти браузера — при перезагрузке страницы данные возвращаются
   к этому состоянию. Никакого сервера и синхронизации между устройствами нет. */

const today = new Date()

const iso = (daysAgo, hour = 12, minute = 0) => {
  const date = new Date(today)
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

/* Суммы везде в копейках: так целые числа и нет ошибок округления. */
const op = (daysAgo, accountId, categoryId, amount, merchant, kind = 'expense', hour = 12) => ({
  id: `o-${daysAgo}-${merchant.length}-${amount}`,
  daysAgo,
  accountId,
  categoryId,
  kind,
  amount,
  merchant,
  occurredAt: iso(daysAgo, hour, (amount % 60)),
  status: 'done',
})

export const seed = {
  users: [
    {
      id: 'u1',
      name: 'Алексей Сидоров',
      email: 'demo@balans.ru',
      password: 'demo1234',
      initials: 'АС',
    },
  ],

  accounts: [
    { id: 'a1', kind: 'card', name: 'Visa •• 4021', bank: 'Т-Банк', last4: '4021', balance: 14823000, frozen: false },
    { id: 'a2', kind: 'card', name: 'МИР •• 7719', bank: 'Сбербанк', last4: '7719', balance: 5248000, frozen: false },
    { id: 'a3', kind: 'savings', name: 'Накопительный счёт', bank: 'ВТБ', last4: '', balance: 2200000, frozen: false },
    { id: 'a4', kind: 'cash', name: 'Наличные', bank: '', last4: '', balance: 2185000, frozen: false },
    { id: 'a5', kind: 'card', name: 'Visa •• 5533', bank: 'Альфа-Банк', last4: '5533', balance: 3800000, frozen: true },
    { id: 'a6', kind: 'card', name: 'МИР •• 8842', bank: 'Озон Банк', last4: '8842', balance: 900000, frozen: false },
  ],

  categories: [
    { id: 'c1', name: 'Супермаркеты', kind: 'expense', color: '#FF5A00' },
    { id: 'c2', name: 'Транспорт', kind: 'expense', color: '#2563EB' },
    { id: 'c3', name: 'Покупки', kind: 'expense', color: '#7C3AED' },
    { id: 'c4', name: 'Здоровье', kind: 'expense', color: '#DC2626' },
    { id: 'c5', name: 'Кафе', kind: 'expense', color: '#D97706' },
    { id: 'c6', name: 'Подписки', kind: 'expense', color: '#0891B2' },
    { id: 'c7', name: 'Дом и ЖКУ', kind: 'expense', color: '#15803D' },
    { id: 'c8', name: 'Развлечения', kind: 'expense', color: '#DB2777' },
    { id: 'c9', name: 'Доходы', kind: 'income', color: '#15803D' },
  ],

  operations: [
    op(0, 'a1', 'c1', 124000, 'Пятёрочка', 'expense', 19),
    op(0, 'a1', 'c2', 48000, 'Яндекс Go', 'expense', 18),
    op(0, 'a2', 'c3', 328000, 'Ozon', 'expense', 14),
    op(0, 'a4', 'c5', 26000, 'Кофейня «Бриз»', 'expense', 9),
    op(1, 'a1', 'c9', 18500000, 'Зарплата', 'income', 9),
    op(2, 'a1', 'c1', 196000, 'Перекрёсток', 'expense', 20),
    op(3, 'a2', 'c6', 39900, 'Яндекс Плюс', 'expense', 8),
    op(4, 'a2', 'c1', 232000, 'ВкусВилл', 'expense', 11),
    op(5, 'a1', 'c2', 62000, 'Такси', 'expense', 8),
    op(6, 'a1', 'c7', 1240000, 'ЖКУ Москва', 'expense', 9),
    op(7, 'a1', 'c5', 69000, 'Столовая', 'expense', 13),
    op(8, 'a2', 'c8', 120000, 'Кино «Октябрь»', 'expense', 19),
    op(9, 'a4', 'c1', 148000, 'Магнит', 'expense', 17),
    op(10, 'a1', 'c5', 29900, 'Spotify', 'expense', 8),
    op(11, 'a1', 'c2', 34000, 'Метро', 'expense', 8),
    op(12, 'a2', 'c4', 56000, 'Аптека «Забота»', 'expense', 12),
    op(13, 'a1', 'c7', 870000, 'ЖКУ Москва', 'expense', 10),
    op(14, 'a1', 'c6', 39900, 'Яндекс Плюс', 'expense', 8),
    op(15, 'a2', 'c1', 214000, 'Пятёрочка', 'expense', 19),
    op(16, 'a1', 'c5', 32000, 'Кофейня «Бриз»', 'expense', 9),
    op(17, 'a3', 'c3', 420000, 'Wildberries', 'expense', 15),
    op(18, 'a1', 'c2', 54000, 'Яндекс Go', 'expense', 9),
    op(19, 'a2', 'c4', 300000, 'Стоматология «Дента»', 'expense', 11),
    op(20, 'a1', 'c7', 90000, 'Интернет «Ростелеком»', 'expense', 10),
    op(21, 'a2', 'c1', 684000, 'Ашан', 'expense', 18),
    op(22, 'a1', 'c6', 22900, 'iCloud+', 'expense', 8),
    op(23, 'a4', 'c5', 185000, 'Ресторан «Терраса»', 'expense', 20),
    op(24, 'a1', 'c2', 78000, 'Такси', 'expense', 19),
    op(25, 'a3', 'c3', 1204000, 'Техника', 'expense', 13),
    op(26, 'a2', 'c1', 189000, 'Пятёрочка', 'expense', 19),
    op(27, 'a1', 'c8', 300000, 'Концерт', 'expense', 20),
    op(28, 'a1', 'c1', 235000, 'Перекрёсток', 'expense', 18),
    op(29, 'a4', 'c5', 28000, 'Кофейня «Бриз»', 'expense', 9),
    op(30, 'a2', 'c1', 178000, 'ВкусВилл', 'expense', 17),
    op(31, 'a1', 'c2', 66000, 'Яндекс Go', 'expense', 8),
    op(32, 'a3', 'c3', 442300, 'Мебель', 'expense', 16),
    op(34, 'a2', 'c4', 82000, 'Аптека «Забота»', 'expense', 12),
    op(35, 'a1', 'c1', 210000, 'Магнит', 'expense', 19),
    op(36, 'a1', 'c2', 180000, 'АЗС «Лукойл»', 'expense', 20),
    op(37, 'a1', 'c5', 220000, 'Суши «Токио»', 'expense', 21),
    op(38, 'a1', 'c6', 65000, 'Notion Plus', 'expense', 8),
    op(39, 'a1', 'c1', 190000, 'Лента', 'expense', 22),
  ],

  budgets: {
    totalLimit: 12000000,
    items: {
      c1: 4200000,
      c2: 1000000,
      c4: 500000,
      c5: 900000,
      c7: 2200000,
      c8: 1200000,
    },
  },

  goals: [
    { id: 'g1', name: 'Отпуск', target: 16000000, saved: 9600000, monthly: 3000000, deadline: 'к 1 июня 2027' },
    { id: 'g2', name: 'Ремонт', target: 60000000, saved: 21000000, monthly: 5000000, deadline: 'к 1 декабря 2027' },
    { id: 'g3', name: 'Финансовая подушка', target: 64000000, saved: 51200000, monthly: 4000000, deadline: 'к 1 февраля 2027' },
    { id: 'g4', name: 'Новый ноутбук', target: 15000000, saved: 4500000, monthly: 1500000, deadline: 'к 1 августа 2027' },
    { id: 'g5', name: 'Первый взнос', target: 90000000, saved: 18000000, monthly: 2500000, deadline: 'к 2029 году' },
  ],

  subscriptions: [
    { id: 's1', name: 'Яндекс Плюс', amount: 39900, period: 'месяц', nextChargeAt: iso(-4).slice(0, 10), status: 'active' },
    { id: 's2', name: 'Spotify Premium', amount: 29900, period: 'месяц', nextChargeAt: iso(-10).slice(0, 10), status: 'active' },
    { id: 's3', name: 'iCloud+ 2 ТБ', amount: 22900, period: 'месяц', nextChargeAt: iso(-16).slice(0, 10), status: 'active' },
    { id: 's4', name: 'Кинопоиск', amount: 34900, period: 'месяц', nextChargeAt: iso(-20).slice(0, 10), status: 'paused' },
    { id: 's5', name: 'Notion Plus', amount: 65000, period: 'месяц', nextChargeAt: iso(-26).slice(0, 10), status: 'active' },
  ],

  cashback: [
    { id: 'cb1', category: 'Супермаркеты', amount: 124000, points: 1240, partner: 'Пятёрочка' },
    { id: 'cb2', category: 'Транспорт', amount: 48000, points: 480, partner: 'Яндекс Go' },
    { id: 'cb3', category: 'Кафе', amount: 26000, points: 260, partner: 'Кофейня «Бриз»' },
    { id: 'cb4', category: 'Покупки', amount: 328000, points: 1640, partner: 'Ozon' },
  ],

  notifications: [
    { id: 'n1', type: 'operation', title: 'Поступление 185 000 ₽', body: 'Зарплата · этот месяц', isRead: false },
    { id: 'n2', type: 'operation', title: 'Списание 3 280 ₽', body: 'Ozon · покупка по карте', isRead: false },
    { id: 'n3', type: 'budget', title: 'Счёт за ЖКУ к оплате', body: '5 120 ₽ · до 20 числа', isRead: false },
    { id: 'n4', type: 'goal', title: 'Пополнение цели «Отпуск»', body: '60 % цели · 96 000 ₽ из 160 000 ₽', isRead: true },
    { id: 'n5', type: 'budget', title: '68 % бюджета израсходовано', body: 'Супермаркеты · категория месяца', isRead: true },
    { id: 'n6', type: 'system', title: 'Карта Visa •• 5533 заблокирована', body: 'Смена статуса · вручную', isRead: true },
  ],

  settings: {
    currency: '₽',
    monthStart: 1,
    notifications: true,
  },

  /* История для графика: суммы по месяцам, начиная с самого раннего. */
  history: [
    { monthsAgo: 5, expenses: 9200000, incomes: 18500000 },
    { monthsAgo: 4, expenses: 10100000, incomes: 18500000 },
    { monthsAgo: 3, expenses: 8700000, incomes: 19000000 },
    { monthsAgo: 2, expenses: 11400000, incomes: 18500000 },
    { monthsAgo: 1, expenses: 9900000, incomes: 20500000 },
  ],
}
