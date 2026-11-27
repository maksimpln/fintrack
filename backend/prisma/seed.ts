import bcrypt from 'bcryptjs'
import { PrismaClient, type OperationKind } from '@prisma/client'
import { DEFAULT_CATEGORIES } from '../src/lib/defaults.js'

const prisma = new PrismaClient()

const RUB = (rub: number) => BigInt(Math.round(rub * 100))

/** Дата без времени: полдень UTC, чтобы @db.Date не сдвигался на день назад. */
const dateOnly = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d, 12))

const dayAgo = (days: number, hour = 12, minute = 0) => {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(hour, minute, 0, 0)
  return d
}

/** Дата в текущем месяце: N дней назад, но не раньше 1-го числа. */
const dayAgoInMonth = (days: number) => {
  const now = new Date()
  const d = new Date(now.getTime() - days * 86_400_000)
  const first = new Date(now.getFullYear(), now.getMonth(), 1)
  return d < first ? first : d
}

const CATEGORIES = [
  ['c1', 'Супермаркеты', 'cart', 'expense'],
  ['c2', 'Транспорт', 'bus', 'expense'],
  ['c3', 'Покупки', 'wallet', 'expense'],
  ['c4', 'Здоровье', 'heart', 'expense'],
  ['c5', 'Кафе и рестораны', 'cup', 'expense'],
  ['c6', 'Подписки', 'music', 'expense'],
  ['c7', 'Дом и ЖКУ', 'home', 'expense'],
  ['c8', 'Развлечения', 'star', 'expense'],
  ['c9', 'Доходы', 'arrow-down', 'income'],
] as const

// [ключ категории, счёт, вид, рубли, дней назад, час, минута, контрагент]
const OPERATIONS: Array<[string, string, OperationKind, number, number, number, number, string]> = [
  ['c1', 'a1', 'expense', 1240, 0, 19, 40, 'Пятёрочка'],
  ['c2', 'a1', 'expense', 480, 0, 18, 15, 'Яндекс Go'],
  ['c3', 'a2', 'expense', 3280, 0, 14, 22, 'Ozon'],
  ['c5', 'a4', 'expense', 260, 0, 9, 30, 'Кофейня «Бриз»'],
  ['c1', 'a1', 'expense', 1960, 2, 20, 10, 'Перекрёсток'],
  ['c1', 'a2', 'expense', 2320, 4, 11, 5, 'ВкусВилл'],
  ['c2', 'a1', 'expense', 620, 5, 8, 20, 'Такси'],
  ['c7', 'a1', 'expense', 12400, 6, 9, 0, 'ЖКУ Москва'],
  ['c5', 'a1', 'expense', 690, 7, 13, 15, 'Обед в «Столовой»'],
  ['c8', 'a2', 'expense', 1200, 8, 19, 45, 'Кино «Октябрь»'],
  ['c1', 'a4', 'expense', 1480, 9, 17, 30, 'Магнит'],
  ['c6', 'a1', 'expense', 299, 10, 8, 15, 'Spotify'],
  ['c2', 'a1', 'expense', 340, 11, 8, 40, 'Метро'],
  ['c4', 'a2', 'expense', 560, 12, 12, 5, 'Аптека «Забота»'],
  ['c7', 'a1', 'expense', 8700, 13, 10, 0, 'ЖКУ Москва'],
  ['c6', 'a1', 'expense', 399, 14, 8, 15, 'Яндекс Плюс'],
  ['c1', 'a2', 'expense', 2140, 15, 19, 20, 'Пятёрочка'],
  ['c5', 'a1', 'expense', 320, 16, 9, 10, 'Кофейня «Бриз»'],
  ['c3', 'a3', 'expense', 4200, 17, 15, 0, 'Wildberries'],
  ['c2', 'a1', 'expense', 540, 18, 9, 5, 'Яндекс Go'],
  ['c4', 'a2', 'expense', 3000, 19, 11, 30, 'Стоматология «Дента»'],
  ['c7', 'a1', 'expense', 900, 20, 10, 20, 'Интернет «Ростелеком»'],
  ['c1', 'a2', 'expense', 6840, 21, 18, 0, 'Ашан'],
  ['c6', 'a1', 'expense', 229, 22, 8, 15, 'iCloud+'],
  ['c5', 'a4', 'expense', 1850, 23, 20, 30, 'Ресторан «Терраса»'],
  ['c2', 'a1', 'expense', 780, 24, 19, 10, 'Такси'],
  ['c3', 'a3', 'expense', 12040, 25, 13, 40, 'Техника'],
  ['c1', 'a2', 'expense', 1890, 25, 19, 55, 'Пятёрочка'],
  ['c8', 'a1', 'expense', 3000, 26, 20, 0, 'Концерт «Мумий Тролль»'],
  ['c1', 'a1', 'expense', 2350, 26, 18, 30, 'Перекрёсток'],
  ['c5', 'a4', 'expense', 280, 27, 9, 0, 'Кофейня «Бриз»'],
  ['c1', 'a2', 'expense', 1780, 27, 17, 45, 'ВкусВилл'],
  ['c2', 'a1', 'expense', 660, 28, 8, 30, 'Яндекс Go'],
  ['c3', 'a3', 'expense', 4423, 28, 16, 10, 'Мебель'],
  ['c4', 'a2', 'expense', 820, 29, 12, 0, 'Аптека «Забота»'],
  ['c1', 'a1', 'expense', 2100, 29, 19, 15, 'Магнит'],
  ['c2', 'a1', 'expense', 1800, 29, 20, 0, 'АЗС «Лукойл»'],
  ['c5', 'a1', 'expense', 2200, 29, 21, 0, 'Суши «Токио»'],
  ['c6', 'a1', 'expense', 650, 29, 8, 0, 'Notion Plus'],
  ['c1', 'a1', 'expense', 1900, 29, 22, 30, 'Лента'],
  ['c9', 'a1', 'income', 185000, 29, 9, 30, 'Зарплата'],
  ['c2', 'a1', 'expense', 900, 29, 23, 0, 'Такси'],
]

async function main() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE "cashback_entries","goal_contributions","budget_items","notifications","subscriptions","goals","budgets","operations","transfers","categories","accounts","settings","sessions","users" CASCADE',
  )

  const user = await prisma.user.create({
    data: {
      email: 'demo@balans.ru',
      name: 'Алексей Сидоров',
      passwordHash: await bcrypt.hash('demo1234', 10),
      settings: { create: { currency: 'RUB', monthStartDay: 1, monthlyLimit: RUB(100000) } },
    },
  })
  const userId = user.id

  const categoryIds = new Map<string, string>()
  for (const [key, name, icon, kind] of CATEGORIES) {
    const c = await prisma.category.create({
      data: { userId, name, icon, kind: kind as 'expense' | 'income', isSystem: true },
    })
    categoryIds.set(key, c.id)
  }

  const accountIds = new Map<string, string>()
  const accounts: Array<[string, 'card' | 'cash' | 'savings', string, string, string | null, number]> = [
    ['a1', 'card', 'Visa •• 4021', 'Т-Банк', '4021', 148230],
    ['a2', 'card', 'МИР •• 7719', 'Сбербанк', '7719', 52480],
    ['a3', 'savings', 'Накопительный счёт', 'ВТБ', null, 22000],
    ['a4', 'cash', 'Наличные', '', null, 21850],
    ['a5', 'card', 'Visa •• 5533', 'Альфа-Банк', '5533', 38000],
    ['a6', 'card', 'МИР •• 8842', 'Озон Банк', '8842', 9000],
  ]
  for (const [key, type, name, bank, last4, balance] of accounts) {
    const a = await prisma.account.create({
      data: { userId, type, name, bank, last4, balance: RUB(balance) },
    })
    accountIds.set(key, a.id)
  }

  for (const [cat, acc, kind, rub, days, hh, mm, merchant] of OPERATIONS) {
    // зарплату за прошлые месяцы создаёт HISTORY; иначе октябрь получает две зарплаты
    if (cat === 'c9') continue
    await prisma.operation.create({
      data: {
        userId,
        accountId: accountIds.get(acc)!,
        categoryId: categoryIds.get(cat)!,
        kind,
        amount: RUB(rub),
        occurredAt: dayAgo(days, hh, mm),
        merchant,
      },
    })
  }

  // История за пять прошлых месяцев: без неё экран «Аналитика» показывает пустые столбцы.
  const HISTORY: Array<[string, string, number, number]> = [
    // категория, контрагент, рубли, день месяца
    ['c1', 'Перекрёсток', 21400, 4], ['c7', 'ЖКУ Москва', 21100, 6],
    ['c2', 'Транспорт за месяц', 5400, 9], ['c5', 'Кафе и бары', 16800, 12],
    ['c3', 'Маркетплейсы', 14200, 17], ['c4', 'Аптека', 3100, 21],
    ['c8', 'Кино и концерты', 6400, 24],
  ]
  const season = [0.94, 1.02, 0.88, 1.06, 0.97]

  for (let back = 5; back >= 1; back--) {
    const base = new Date()
    const rate = season[5 - back]
    const monthDate = (day: number) => new Date(base.getFullYear(), base.getMonth() - back, day, 12, 0, 0)
    await prisma.operation.create({
      data: {
        userId, accountId: accountIds.get('a1')!, categoryId: categoryIds.get('c9')!,
        kind: 'income', amount: RUB(Math.round(185000 * rate)),
        occurredAt: monthDate(5), merchant: 'Зарплата',
      },
    })
    for (const [cat, merchant, rub, day] of HISTORY) {
      await prisma.operation.create({
        data: {
          userId, accountId: accountIds.get(cat === 'c7' ? 'a1' : 'a2')!,
          categoryId: categoryIds.get(cat)!, kind: 'expense',
          amount: RUB(Math.round(rub * rate)), occurredAt: monthDate(day), merchant,
        },
      })
    }
  }

  // Текущий месяц: демо-стенд должен быть живым, иначе графики и бюджеты пустые.
  await prisma.operation.create({
    data: {
      userId, accountId: accountIds.get('a1')!, categoryId: categoryIds.get('c9')!,
      kind: 'income', amount: RUB(185000),
      occurredAt: dayAgo(6, 10), merchant: 'Зарплата',
    },
  })
  for (const [cat, merchant, rub, day] of HISTORY) {
    await prisma.operation.create({
      data: {
        userId, accountId: accountIds.get(cat === 'c7' ? 'a1' : 'a2')!,
        categoryId: categoryIds.get(cat)!, kind: 'expense',
        amount: RUB(Math.round(rub * 0.85)),
        occurredAt: dayAgo(Math.min(day, 10), 13, 30), merchant,
      },
    })
  }

  const now = new Date()
  const periodStart = dateOnly(now.getFullYear(), now.getMonth(), 1)
  const periodEnd = dateOnly(now.getFullYear(), now.getMonth() + 1, 0)
  const budget = await prisma.budget.create({
    data: {
      userId, periodStart, periodEnd, totalLimit: RUB(100000),
      items: {
        create: [
          { categoryId: categoryIds.get('c1')!, limitAmount: RUB(42000) },
          { categoryId: categoryIds.get('c2')!, limitAmount: RUB(10000) },
          { categoryId: categoryIds.get('c7')!, limitAmount: RUB(22000) },
          { categoryId: categoryIds.get('c5')!, limitAmount: RUB(9000) },
          { categoryId: categoryIds.get('c8')!, limitAmount: RUB(12000) },
          { categoryId: categoryIds.get('c4')!, limitAmount: RUB(5000) },
        ],
      },
    },
  })

  const goals: Array<[string, string, string, number, number, number, Date | null]> = [
    ['Отпуск', 'target', 'accent', 160000, 96000, 30000, dateOnly(2027, 5, 1)],
    ['Ремонт', 'edit', 'ink', 600000, 210000, 50000, dateOnly(2027, 11, 1)],
    ['Финансовая подушка', 'shield', 'warning', 640000, 512000, 40000, dateOnly(2027, 1, 1)],
    ['Новый ноутбук', 'gift', 'warning', 150000, 45000, 15000, dateOnly(2027, 7, 1)],
    ['Первый взнос', 'home', 'accent', 900000, 180000, 25000, dateOnly(2029, 0, 1)],
  ]
  for (const [name, icon, color, target, saved, monthly, deadline] of goals) {
    await prisma.goal.create({
      data: {
        userId, name, icon, color,
        targetAmount: RUB(target), savedAmount: RUB(saved),
        autoMonthly: RUB(monthly), deadline,
      },
    })
  }

  // Следующее списание всегда в будущем: берём следующий месяц.
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const subs: Array<[string, number, Date]> = [
    ['Яндекс Плюс', 399, dateOnly(nextMonth.getFullYear(), nextMonth.getMonth(), 2)],
    ['Spotify Premium', 299, dateOnly(nextMonth.getFullYear(), nextMonth.getMonth(), 12)],
    ['iCloud+ 2 ТБ', 229, dateOnly(nextMonth.getFullYear(), nextMonth.getMonth(), 18)],
    ['Кинопоиск', 349, dateOnly(nextMonth.getFullYear(), nextMonth.getMonth(), 21)],
    ['Notion Plus', 650, dateOnly(nextMonth.getFullYear(), nextMonth.getMonth(), 28)],
  ]
  for (const [name, amount, next] of subs) {
    await prisma.subscription.create({
      data: { userId, name, amount: RUB(amount), nextChargeAt: next },
    })
  }

  const notifications: Array<[string, string, string, boolean, number]> = [
    ['operation', 'Поступление 185 000 ₽', 'Зарплата · текущий месяц', false, 1],
    ['operation', 'Списание 3 280 ₽', 'Ozon · покупка по карте', false, 1],
    ['budget', 'Счёт за ЖКУ к оплате', '12 400 ₽ · до 20 числа', false, 2],
    ['goal', 'Пополнение цели «Отпуск»', '60% цели · 96 000 ₽ из 160 000 ₽', true, 3],
    ['budget', '68% бюджета израсходовано', 'Супермаркеты · категория месяца', true, 4],
    ['system', 'Карта МИР •• 7719 обновлена', 'Смена названия · вручную', true, 5],
  ]
  for (const [type, title, text, isRead, days] of notifications) {
    await prisma.notification.create({
      data: {
        userId, type: type as 'operation' | 'goal' | 'budget' | 'system',
        title, body: text, isRead, createdAt: dayAgo(days),
      },
    })
  }

  await prisma.cashbackEntry.createMany({
    data: [
      { userId, categoryId: categoryIds.get('c1')!, amount: RUB(62), rate: 5 },
      { userId, categoryId: categoryIds.get('c1')!, amount: RUB(107), rate: 5 },
      { userId, categoryId: categoryIds.get('c3')!, amount: RUB(98), rate: 3 },
      { userId, categoryId: categoryIds.get('c5')!, amount: RUB(27), rate: 7 },
      { userId, categoryId: categoryIds.get('c2')!, amount: RUB(14), rate: 3 },
    ],
  })

  // История кэшбэка: итоги прошлых месяцев совпадают с макетом — 4 720 / 5 980 / 6 412 ₽.
  const CASHBACK_HISTORY: Array<{ back: number; entries: Array<[string, number, number]> }> = [
    // сколько месяцев назад, [категория, рубли кэшбэка, ставка в %]
    { back: 3, entries: [['c1', 1240, 5], ['c5', 630, 7], ['c2', 480, 3], ['c3', 1850, 3], ['c7', 520, 3]] },
    { back: 2, entries: [['c1', 1860, 5], ['c5', 980, 7], ['c2', 640, 3], ['c3', 2500, 3]] },
    { back: 1, entries: [['c1', 1480, 5], ['c1', 960, 5], ['c5', 720, 7], ['c2', 512, 3], ['c3', 1640, 3], ['c7', 1100, 2]] },
  ]
  for (const { back, entries } of CASHBACK_HISTORY) {
    const base = new Date()
    for (const [i, [cat, rub, rate]] of entries.entries()) {
      await prisma.cashbackEntry.create({
        data: {
          userId, categoryId: categoryIds.get(cat)!, amount: RUB(rub), rate,
          createdAt: new Date(base.getFullYear(), base.getMonth() - back, 3 + i * 4, 12, 0, 0),
        },
      })
    }
  }

  // Текущий месяц: пять записей выше дают 308 ₽, крупные покупки доводят месяц до 7 830 ₽.
  const CASHBACK_TOPUP: Array<[string, number, number]> = [
    ['c1', 3480, 5], ['c3', 1862, 3], ['c7', 1240, 3], ['c8', 940, 5],
  ]
  for (const [i, [cat, rub, rate]] of CASHBACK_TOPUP.entries()) {
    await prisma.cashbackEntry.create({
      data: {
        userId, categoryId: categoryIds.get(cat)!, amount: RUB(rub), rate,
        createdAt: dayAgoInMonth(3 + i * 3),
      },
    })
  }

  // Второй аккаунт без данных: показывает пустые состояния на всех экранах.
  await prisma.user.create({
    data: {
      email: 'empty@balans.ru',
      name: 'Новый пользователь',
      passwordHash: await bcrypt.hash('empty1234', 10),
      settings: { create: { currency: 'RUB', monthStartDay: 1, monthlyLimit: 0 } },
      categories: { createMany: { data: DEFAULT_CATEGORIES.map(c => ({ ...c, isSystem: true })) } },
    },
  })

  const counts = {
    users: await prisma.user.count(),
    accounts: await prisma.account.count(),
    categories: await prisma.category.count(),
    operations: await prisma.operation.count(),
    budgetItems: await prisma.budgetItem.count(),
    goals: await prisma.goal.count(),
    subscriptions: await prisma.subscription.count(),
    notifications: await prisma.notification.count(),
    cashback: await prisma.cashbackEntry.count(),
    budget: budget.id.slice(0, 8),
  }
  console.log('seed готов:', counts)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
