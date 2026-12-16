/* Мок-слой для разработки без бэкенда: держит состояние в памяти. */
import type {
  Account, Budget, Category, Goal, Notification, Operation, Subscription, Summary, User,
} from '../interfaces/domain'

const uid = () => Math.random().toString(36).slice(2, 10)
const now = new Date()
const iso = (d: number, h = 12, m = 0) => {
  const x = new Date(now)
  x.setDate(x.getDate() - d)
  x.setHours(h, m, 0, 0)
  return x.toISOString()
}

/* Демо-доступ: проверяется в имитации входа, токенов нет. */
export const DEMO_PASSWORD = 'demo1234'

export const db = {
  goals: [
    { id: 'g1', name: 'Отпуск', target: 16000000, saved: 9600000, monthly: 3000000, deadline: 'к 1 июня 2027', icon: 'target', tone: 'accent' },
    { id: 'g2', name: 'Ремонт', target: 60000000, saved: 21000000, monthly: 5000000, deadline: 'к 1 декабря 2027', icon: 'edit', tone: 'ink' },
    { id: 'g3', name: 'Финансовая подушка', target: 64000000, saved: 51200000, monthly: 4000000, deadline: 'к 1 февраля 2027', icon: 'shield', tone: 'warning' },
    { id: 'g4', name: 'Новый ноутбук', target: 15000000, saved: 4500000, monthly: 1500000, deadline: 'к 1 августа 2027', icon: 'gift', tone: 'warning' },
    { id: 'g5', name: 'Первый взнос', target: 90000000, saved: 18000000, monthly: 2500000, deadline: 'к 2029 году', icon: 'home', tone: 'accent' },
  ] as Goal[],
  user: { id: 'u1', name: 'Алексей Сидоров', email: 'demo@balans.ru' } as User,
  accounts: [
    { id: 'a1', kind: 'card', name: 'Visa •• 4021', bank: 'Т-Банк', last4: '4021', balance: 14823000 },
    { id: 'a2', kind: 'card', name: 'МИР •• 7719', bank: 'Сбербанк', last4: '7719', balance: 5248000 },
    { id: 'a3', kind: 'savings', name: 'Накопительный счёт', bank: 'ВТБ', balance: 2200000 },
    { id: 'a4', kind: 'cash', name: 'Наличные', balance: 2185000 },
    { id: 'a5', kind: 'card', name: 'Visa •• 5533', bank: 'Альфа-Банк', last4: '5533', balance: 3800000 },
    { id: 'a6', kind: 'card', name: 'МИР •• 8842', bank: 'Озон Банк', last4: '8842', balance: 900000 },
  ] as Account[],
  subscriptions: [
    { id: 's1', name: 'Яндекс Плюс', amount: 39900, period: 'month', nextChargeAt: '2026-11-02', status: 'active' },
    { id: 's2', name: 'Spotify Premium', amount: 29900, period: 'month', nextChargeAt: '2026-11-12', status: 'active' },
    { id: 's3', name: 'iCloud+ 2 ТБ', amount: 22900, period: 'month', nextChargeAt: '2026-11-18', status: 'active' },
    { id: 's4', name: 'Кинопоиск', amount: 34900, period: 'month', nextChargeAt: '2026-11-21', status: 'active' },
    { id: 's5', name: 'Notion Plus', amount: 65000, period: 'month', nextChargeAt: '2026-11-28', status: 'active' },
  ] as Subscription[],
  categories: [
    { id: 'c1', name: 'Супермаркеты', icon: 'cart', kind: 'expense' },
    { id: 'c2', name: 'Транспорт', icon: 'bus', kind: 'expense' },
    { id: 'c3', name: 'Покупки', icon: 'wallet', kind: 'expense' },
    { id: 'c4', name: 'Здоровье', icon: 'heart', kind: 'expense' },
    { id: 'c5', name: 'Кафе', icon: 'cup', kind: 'expense' },
    { id: 'c6', name: 'Подписки', icon: 'music', kind: 'expense' },
    { id: 'c7', name: 'Дом и ЖКУ', icon: 'bolt', kind: 'expense' },
    { id: 'c8', name: 'Развлечения', icon: 'star', kind: 'expense' },
    { id: 'c9', name: 'Доходы', icon: 'arrow-down', kind: 'income' },
  ] as Category[],
  operations: [
    { id: 'o01', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 124000, occurredAt: iso(0, 19, 40), merchant: 'Пятёрочка', status: 'done' },
    { id: 'o02', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 48000, occurredAt: iso(0, 18, 15), merchant: 'Яндекс Go', status: 'done' },
    { id: 'o03', accountId: 'a2', categoryId: 'c3', kind: 'expense', amount: 328000, occurredAt: iso(0, 14, 22), merchant: 'Ozon', status: 'done' },
    { id: 'o04', accountId: 'a4', categoryId: 'c5', kind: 'expense', amount: 26000, occurredAt: iso(0, 9, 30), merchant: 'Кофейня «Бриз»', status: 'done' },
    { id: 'o05', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 196000, occurredAt: iso(2, 20, 10), merchant: 'Перекрёсток', status: 'done' },
    { id: 'o06', accountId: 'a2', categoryId: 'c1', kind: 'expense', amount: 232000, occurredAt: iso(4, 11, 5), merchant: 'ВкусВилл', status: 'done' },
    { id: 'o07', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 62000, occurredAt: iso(5, 8, 20), merchant: 'Такси', status: 'done' },
    { id: 'o08', accountId: 'a1', categoryId: 'c7', kind: 'expense', amount: 1240000, occurredAt: iso(6, 9, 0), merchant: 'ЖКУ Москва', status: 'done' },
    { id: 'o09', accountId: 'a1', categoryId: 'c5', kind: 'expense', amount: 69000, occurredAt: iso(7, 13, 15), merchant: 'Обед в «Столовой»', status: 'done' },
    { id: 'o10', accountId: 'a2', categoryId: 'c8', kind: 'expense', amount: 120000, occurredAt: iso(8, 19, 45), merchant: 'Кино «Октябрь»', status: 'done' },
    { id: 'o11', accountId: 'a4', categoryId: 'c1', kind: 'expense', amount: 148000, occurredAt: iso(9, 17, 30), merchant: 'Магнит', status: 'done' },
    { id: 'o12', accountId: 'a1', categoryId: 'c6', kind: 'expense', amount: 29900, occurredAt: iso(10, 8, 15), merchant: 'Spotify', status: 'done' },
    { id: 'o13', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 34000, occurredAt: iso(11, 8, 40), merchant: 'Метро', status: 'done' },
    { id: 'o14', accountId: 'a2', categoryId: 'c4', kind: 'expense', amount: 56000, occurredAt: iso(12, 12, 5), merchant: 'Аптека «Забота»', status: 'done' },
    { id: 'o15', accountId: 'a1', categoryId: 'c7', kind: 'expense', amount: 870000, occurredAt: iso(13, 10, 0), merchant: 'ЖКУ Москва', status: 'done' },
    { id: 'o16', accountId: 'a1', categoryId: 'c6', kind: 'expense', amount: 39900, occurredAt: iso(14, 8, 15), merchant: 'Яндекс Плюс', status: 'done' },
    { id: 'o17', accountId: 'a2', categoryId: 'c1', kind: 'expense', amount: 214000, occurredAt: iso(15, 19, 20), merchant: 'Пятёрочка', status: 'done' },
    { id: 'o18', accountId: 'a1', categoryId: 'c5', kind: 'expense', amount: 32000, occurredAt: iso(16, 9, 10), merchant: 'Кофейня «Бриз»', status: 'done' },
    { id: 'o19', accountId: 'a3', categoryId: 'c3', kind: 'expense', amount: 420000, occurredAt: iso(17, 15, 0), merchant: 'Wildberries', status: 'done' },
    { id: 'o20', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 54000, occurredAt: iso(18, 9, 5), merchant: 'Яндекс Go', status: 'done' },
    { id: 'o21', accountId: 'a2', categoryId: 'c4', kind: 'expense', amount: 300000, occurredAt: iso(19, 11, 30), merchant: 'Стоматология «Дента»', status: 'done' },
    { id: 'o22', accountId: 'a1', categoryId: 'c7', kind: 'expense', amount: 90000, occurredAt: iso(20, 10, 20), merchant: 'Интернет «Ростелеком»', status: 'done' },
    { id: 'o23', accountId: 'a2', categoryId: 'c1', kind: 'expense', amount: 684000, occurredAt: iso(21, 18, 0), merchant: 'Ашан', status: 'done' },
    { id: 'o24', accountId: 'a1', categoryId: 'c6', kind: 'expense', amount: 22900, occurredAt: iso(22, 8, 15), merchant: 'iCloud+', status: 'done' },
    { id: 'o25', accountId: 'a4', categoryId: 'c5', kind: 'expense', amount: 185000, occurredAt: iso(23, 20, 30), merchant: 'Ресторан «Терраса»', status: 'done' },
    { id: 'o26', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 78000, occurredAt: iso(24, 19, 10), merchant: 'Такси', status: 'done' },
    { id: 'o27', accountId: 'a3', categoryId: 'c3', kind: 'expense', amount: 1204000, occurredAt: iso(25, 13, 40), merchant: 'Техника', status: 'done' },
    { id: 'o28', accountId: 'a2', categoryId: 'c1', kind: 'expense', amount: 189000, occurredAt: iso(25, 19, 55), merchant: 'Пятёрочка', status: 'done' },
    { id: 'o29', accountId: 'a1', categoryId: 'c8', kind: 'expense', amount: 300000, occurredAt: iso(26, 20, 0), merchant: 'Концерт «Мумий Тролль»', status: 'done' },
    { id: 'o30', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 235000, occurredAt: iso(26, 18, 30), merchant: 'Перекрёсток', status: 'done' },
    { id: 'o31', accountId: 'a4', categoryId: 'c5', kind: 'expense', amount: 28000, occurredAt: iso(27, 9, 0), merchant: 'Кофейня «Бриз»', status: 'done' },
    { id: 'o32', accountId: 'a2', categoryId: 'c1', kind: 'expense', amount: 178000, occurredAt: iso(27, 17, 45), merchant: 'ВкусВилл', status: 'done' },
    { id: 'o33', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 66000, occurredAt: iso(28, 8, 30), merchant: 'Яндекс Go', status: 'done' },
    { id: 'o34', accountId: 'a3', categoryId: 'c3', kind: 'expense', amount: 442300, occurredAt: iso(28, 16, 10), merchant: 'Мебель', status: 'done' },
    { id: 'o35', accountId: 'a2', categoryId: 'c4', kind: 'expense', amount: 82000, occurredAt: iso(29, 12, 0), merchant: 'Аптека «Забота»', status: 'done' },
    { id: 'o36', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 210000, occurredAt: iso(29, 19, 15), merchant: 'Магнит', status: 'done' },
    { id: 'o37', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 180000, occurredAt: iso(29, 20, 0), merchant: 'АЗС «Лукойл»', status: 'done' },
    { id: 'o38', accountId: 'a1', categoryId: 'c5', kind: 'expense', amount: 220000, occurredAt: iso(29, 21, 0), merchant: 'Суши «Токио»', status: 'done' },
    { id: 'o39', accountId: 'a1', categoryId: 'c6', kind: 'expense', amount: 65000, occurredAt: iso(29, 8, 0), merchant: 'Notion Plus', status: 'done' },
    { id: 'o40', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 190000, occurredAt: iso(29, 22, 30), merchant: 'Лента', status: 'done' },
    { id: 'o41', accountId: 'a1', categoryId: 'c9', kind: 'income', amount: 18500000, occurredAt: iso(1, 9, 30), merchant: 'Зарплата', status: 'done' },
    { id: 'o42', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 90000, occurredAt: iso(29, 23, 0), merchant: 'Такси', status: 'done' },
    { id: 'o43', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 68000, occurredAt: iso(16, 8, 50), merchant: 'Метро', status: 'done' },
    { id: 'o44', accountId: 'a2', categoryId: 'c3', kind: 'expense', amount: 198000, occurredAt: iso(12, 21, 10), merchant: 'Ozon', status: 'done' },
  ] as Operation[],
  notifications: [
    { id: 'n1', type: 'operation', title: 'Поступление 185 000 ₽', body: 'Зарплата · октябрь', time: '09:30', isRead: false },
    { id: 'n2', type: 'operation', title: 'Списание 3 280 ₽', body: 'Ozon · покупка по карте', time: '14:22', isRead: false },
    { id: 'n3', type: 'budget', title: 'Счёт за ЖКУ к оплате', body: '5 120 ₽ · до 20 октября', time: '12:05', isRead: false },
    { id: 'n4', type: 'goal', title: 'Пополнение цели «Отпуск»', body: '54% цели · 41 000 ₽ из 75 000 ₽', time: '18:40', isRead: true },
    { id: 'n5', type: 'budget', title: '68% бюджета израсходовано', body: 'Супермаркеты · категория месяца', time: '16:02', isRead: true },
    { id: 'n6', type: 'system', title: 'Карта МИР •• 7719 обновлена', body: 'Смена названия · вручную', time: '10:33', isRead: true },
  ] as Notification[],
}


/* История за предыдущие месяцы: нужна, чтобы графики динамики и структура
   расходов были содержательными без сервера. */
const history: Operation[] = [
  { id: 'h01', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 512000, occurredAt: iso(38, 19), merchant: 'Перекрёсток', status: 'done' },
  { id: 'h02', accountId: 'a2', categoryId: 'c3', kind: 'expense', amount: 289000, occurredAt: iso(41, 14), merchant: 'Ozon', status: 'done' },
  { id: 'h03', accountId: 'a1', categoryId: 'c7', kind: 'expense', amount: 1160000, occurredAt: iso(45, 10), merchant: 'ЖКУ Москва', status: 'done' },
  { id: 'h04', accountId: 'a4', categoryId: 'c5', kind: 'expense', amount: 88000, occurredAt: iso(48, 20), merchant: 'Кафе «Прага»', status: 'done' },
  { id: 'h05', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 604000, occurredAt: iso(62, 18), merchant: 'Ашан', status: 'done' },
  { id: 'h06', accountId: 'a2', categoryId: 'c8', kind: 'expense', amount: 240000, occurredAt: iso(66, 19), merchant: 'Театр', status: 'done' },
  { id: 'h07', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 96000, occurredAt: iso(70, 9), merchant: 'Яндекс Go', status: 'done' },
  { id: 'h08', accountId: 'a3', categoryId: 'c3', kind: 'expense', amount: 1490000, occurredAt: iso(73, 15), merchant: 'Техника', status: 'done' },
  { id: 'h09', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 458000, occurredAt: iso(92, 19), merchant: 'ВкусВилл', status: 'done' },
  { id: 'h10', accountId: 'a2', categoryId: 'c4', kind: 'expense', amount: 320000, occurredAt: iso(96, 11), merchant: 'Стоматология', status: 'done' },
  { id: 'h11', accountId: 'a1', categoryId: 'c5', kind: 'expense', amount: 154000, occurredAt: iso(101, 20), merchant: 'Суши «Токио»', status: 'done' },
  { id: 'h12', accountId: 'a2', categoryId: 'c6', kind: 'expense', amount: 39900, occurredAt: iso(105, 8), merchant: 'Яндекс Плюс', status: 'done' },
  { id: 'h13', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 389000, occurredAt: iso(122, 18), merchant: 'Лента', status: 'done' },
  { id: 'h14', accountId: 'a1', categoryId: 'c2', kind: 'expense', amount: 132000, occurredAt: iso(127, 9), merchant: 'АЗС «Лукойл»', status: 'done' },
  { id: 'h15', accountId: 'a2', categoryId: 'c8', kind: 'expense', amount: 410000, occurredAt: iso(131, 19), merchant: 'Концерт', status: 'done' },
  { id: 'h16', accountId: 'a1', categoryId: 'c7', kind: 'expense', amount: 980000, occurredAt: iso(135, 10), merchant: 'ЖКУ Москва', status: 'done' },
  { id: 'h17', accountId: 'a1', categoryId: 'c1', kind: 'expense', amount: 431000, occurredAt: iso(152, 18), merchant: 'Магнит', status: 'done' },
  { id: 'h18', accountId: 'a2', categoryId: 'c3', kind: 'expense', amount: 356000, occurredAt: iso(156, 14), merchant: 'Wildberries', status: 'done' },
  { id: 'h19', accountId: 'a1', categoryId: 'c5', kind: 'expense', amount: 112000, occurredAt: iso(160, 20), merchant: 'Столовая', status: 'done' },
  { id: 'h20', accountId: 'a1', categoryId: 'c9', kind: 'income', amount: 18500000, occurredAt: iso(46, 9), merchant: 'Зарплата', status: 'done' },
  { id: 'h21', accountId: 'a1', categoryId: 'c9', kind: 'income', amount: 18500000, occurredAt: iso(76, 9), merchant: 'Зарплата', status: 'done' },
  { id: 'h22', accountId: 'a1', categoryId: 'c9', kind: 'income', amount: 18500000, occurredAt: iso(106, 9), merchant: 'Зарплата', status: 'done' },
  { id: 'h23', accountId: 'a1', categoryId: 'c9', kind: 'income', amount: 18500000, occurredAt: iso(136, 9), merchant: 'Зарплата', status: 'done' },
]

db.operations.push(...history)

const MONTHS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']

export const mock = {
  delay<T>(value: T, ms = 220): Promise<T> {
    return new Promise(resolve => setTimeout(() => resolve(value), ms))
  },

  summary(): Summary {
    const month = db.operations.filter(o => new Date(o.occurredAt).getMonth() === now.getMonth())
    const expenses = month.filter(o => o.kind === 'expense').reduce((s, o) => s + o.amount, 0)
    const incomes = month.filter(o => o.kind === 'income').reduce((s, o) => s + o.amount, 0)
    return {
      expenses, incomes, balance: incomes - expenses,
      avgPerDay: Math.round(expenses / Math.max(1, now.getDate())),
      prevExpenses: Math.round(expenses / 0.88),
    }
  },

  budget(): Budget {
    const limits: Record<string, number> = {
      c1: 4200000, c2: 1000000, c7: 2200000, c5: 900000, c8: 1200000, c4: 500000,
    }
    const items = Object.entries(limits).map(([categoryId, limit]) => ({
      categoryId, limit,
      spent: db.operations.filter(o => o.categoryId === categoryId && o.kind === 'expense'
        && new Date(o.occurredAt).getMonth() === now.getMonth())
        .reduce((s, o) => s + o.amount, 0),
    }))
    return {
      period: new Date().toISOString().slice(0, 7),
      totalLimit: 10000000,
      totalSpent: items.reduce((s, i) => s + i.spent, 0),
      items,
    }
  },

  goals(): Goal[] {
    return db.goals
  },

  addGoal(goal: Goal): Goal {
    db.goals.push(goal)
    return goal
  },

  contribute(id: string, amount: number): boolean {
    const goal = db.goals.find(g => g.id === id)
    if (!goal) return false
    goal.saved = Math.min(goal.target, goal.saved + amount)
    return true
  },

  dynamics(): Array<{ label: string; income: number; expense: number }> {
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
      const monthOps = db.operations.filter(o => {
        const d = new Date(o.occurredAt)
        return d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth()
      })
      return {
        label: MONTHS[date.getMonth()],
        income: monthOps.filter(o => o.kind === 'income').reduce((sum, o) => sum + o.amount, 0),
        expense: monthOps.filter(o => o.kind === 'expense').reduce((sum, o) => sum + o.amount, 0),
      }
    })
  },

  byCategory(): Array<{ name: string; amount: number }> {
    const totals = new Map<string, number>()
    db.operations
      .filter(o => o.kind === 'expense' && new Date(o.occurredAt).getMonth() === now.getMonth())
      .forEach(o => {
        const category = db.categories.find(c => c.id === o.categoryId)
        const name = category?.name ?? 'Прочее'
        totals.set(name, (totals.get(name) ?? 0) + o.amount)
      })
    return [...totals.entries()]
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
  },

  createOperation(input: Omit<Operation, 'id' | 'status'>): Operation {
    const op: Operation = { ...input, id: uid(), status: 'done' }
    db.operations.unshift(op)
    const acc = db.accounts.find(a => a.id === op.accountId)
    if (acc) acc.balance += op.kind === 'expense' ? -op.amount : op.amount
    return op
  },

  updateOperation(id: string, patch: Partial<Operation>): Operation | null {
    const op = db.operations.find(o => o.id === id)
    if (!op) return null
    Object.assign(op, patch)
    return op
  },

  deleteOperation(id: string): boolean {
    const i = db.operations.findIndex(o => o.id === id)
    if (i < 0) return false
    db.operations.splice(i, 1)
    return true
  },
}
