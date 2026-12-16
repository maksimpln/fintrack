/* Имитация базы и REST API: состояние в памяти браузера.
   При перезагрузке страницы всё возвращается к демо-данным из seed.js —
   так и задумано, синхронизации между устройствами нет. */
import { useSyncExternalStore } from 'react'
import { seed } from './seed.js'

const clone = (value) => JSON.parse(JSON.stringify(value))

const createState = () => ({
  ...clone(seed),
  user: null,
})

let state = createState()
const listeners = new Set()

const emit = () => listeners.forEach((listener) => listener())

const set = (patch) => {
  state = { ...state, ...patch }
  emit()
}

export const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getState = () => state
export const useStore = () => useSyncExternalStore(subscribe, getState, getState)

/* ───────────────────────── сессия ───────────────────────── */

export const login = (email, password) => {
  const errors = {}
  const normalized = email.trim().toLowerCase()

  if (!normalized) errors.email = 'Введите почту'
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized)) errors.email = 'Похоже, в адресе опечатка'
  if (!password) errors.password = 'Введите пароль'

  if (Object.keys(errors).length) return { ok: false, errors }

  const user = state.users.find(
    (candidate) => candidate.email.toLowerCase() === normalized && candidate.password === password,
  )
  if (!user) {
    return { ok: false, errors: { form: 'Неверная почта или пароль. Подсказка — под полями.' } }
  }

  const { password: _password, ...profile } = user
  set({ user: profile })
  return { ok: true }
}

export const logout = () => set({ user: null })

export const resetData = () => {
  const user = state.user
  state = { ...createState(), user }
  emit()
}

export const updateProfile = (patch) => {
  const name = (patch.name || state.user.name).trim()
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const next = { ...patch, initials }
  set({
    user: { ...state.user, ...next },
    users: state.users.map((user) => (user.email === state.user.email ? { ...user, ...next } : user)),
  })
}

export const updateSettings = (patch) => set({ settings: { ...state.settings, ...patch } })

/* ───────────────────────── операции ───────────────────────── */

const uid = () => Math.random().toString(36).slice(2, 10)

const applyBalance = (accountId, kind, amount, sign = 1) => {
  set({
    accounts: state.accounts.map((account) =>
      account.id === accountId
        ? { ...account, balance: account.balance + sign * (kind === 'income' ? amount : -amount) }
        : account,
    ),
  })
}

export const createOperation = (input) => {
  const errors = {}
  const amount = Number(input.amount)
  if (!input.amount || Number.isNaN(amount) || amount <= 0) errors.amount = 'Сумма больше нуля'
  if (!input.categoryId) errors.categoryId = 'Выберите категорию'
  if (!input.accountId) errors.accountId = 'Выберите счёт'
  if (!input.merchant || !input.merchant.trim()) errors.merchant = 'Укажите получателя'
  if (Object.keys(errors).length) return { ok: false, errors }

  const operation = {
    id: uid(),
    accountId: input.accountId,
    categoryId: input.categoryId,
    kind: input.kind,
    amount: Math.round(amount * 100),
    merchant: input.merchant.trim(),
    occurredAt: new Date(input.occurredAt || Date.now()).toISOString(),
    status: 'done',
  }

  set({ operations: [operation, ...state.operations] })
  applyBalance(operation.accountId, operation.kind, operation.amount, 1)
  return { ok: true, operation }
}

export const updateOperation = (id, input) => {
  const previous = state.operations.find((operation) => operation.id === id)
  if (!previous) return { ok: false, errors: { form: 'Операция не найдена' } }

  const amount = Number(input.amount)
  if (!amount || amount <= 0) return { ok: false, errors: { amount: 'Сумма больше нуля' } }

  const next = {
    ...previous,
    accountId: input.accountId,
    categoryId: input.categoryId,
    kind: input.kind,
    amount: Math.round(amount * 100),
    merchant: input.merchant.trim(),
    occurredAt: new Date(input.occurredAt).toISOString(),
  }

  set({ operations: state.operations.map((operation) => (operation.id === id ? next : operation)) })
  applyBalance(previous.accountId, previous.kind, previous.amount, -1)
  applyBalance(next.accountId, next.kind, next.amount, 1)
  return { ok: true }
}

export const deleteOperation = (id) => {
  const operation = state.operations.find((item) => item.id === id)
  if (!operation) return
  set({ operations: state.operations.filter((item) => item.id !== id) })
  applyBalance(operation.accountId, operation.kind, operation.amount, -1)
}

/* ───────────────────────── бюджеты ───────────────────────── */

export const updateBudgetLimit = (categoryId, rubles) => {
  const value = Math.max(0, Math.round(Number(rubles) * 100))
  set({ budgets: { ...state.budgets, items: { ...state.budgets.items, [categoryId]: value } } })
}

export const updateBudgetTotal = (rubles) => {
  set({ budgets: { ...state.budgets, totalLimit: Math.max(0, Math.round(Number(rubles) * 100)) } })
}

/* ───────────────────────── цели ───────────────────────── */

export const createGoal = (input) => {
  const errors = {}
  if (!input.name?.trim()) errors.name = 'Название цели'
  if (!Number(input.target) || Number(input.target) <= 0) errors.target = 'Сумма цели больше нуля'
  if (Object.keys(errors).length) return { ok: false, errors }

  const goal = {
    id: uid(),
    name: input.name.trim(),
    target: Math.round(Number(input.target) * 100),
    saved: Math.round(Number(input.saved || 0) * 100),
    monthly: Math.round(Number(input.monthly || 0) * 100),
    deadline: input.deadline?.trim() || 'без срока',
  }
  set({ goals: [...state.goals, goal] })
  return { ok: true }
}

export const updateGoal = (id, input) => {
  set({
    goals: state.goals.map((goal) =>
      goal.id === id
        ? {
            ...goal,
            name: input.name?.trim() || goal.name,
            target: Math.round(Number(input.target) * 100),
            monthly: Math.round(Number(input.monthly || 0) * 100),
            deadline: input.deadline?.trim() || goal.deadline,
          }
        : goal,
    ),
  })
}

export const deleteGoal = (id) => set({ goals: state.goals.filter((goal) => goal.id !== id) })

export const contributeGoal = (id, rubles) => {
  const amount = Math.round(Number(rubles) * 100)
  if (!amount || amount <= 0) return
  set({
    goals: state.goals.map((goal) =>
      goal.id === id ? { ...goal, saved: Math.min(goal.target, goal.saved + amount) } : goal,
    ),
  })
}

/* ───────────────────────── подписки ───────────────────────── */

export const createSubscription = (input) => {
  if (!input.name?.trim() || !Number(input.amount)) return { ok: false, errors: { form: 'Заполните название и сумму' } }
  const subscription = {
    id: uid(),
    name: input.name.trim(),
    amount: Math.round(Number(input.amount) * 100),
    period: 'месяц',
    nextChargeAt: input.nextChargeAt || new Date().toISOString().slice(0, 10),
    status: 'active',
  }
  set({ subscriptions: [...state.subscriptions, subscription] })
  return { ok: true }
}

export const toggleSubscription = (id) => {
  set({
    subscriptions: state.subscriptions.map((subscription) =>
      subscription.id === id
        ? { ...subscription, status: subscription.status === 'active' ? 'paused' : 'active' }
        : subscription,
    ),
  })
}

export const deleteSubscription = (id) =>
  set({ subscriptions: state.subscriptions.filter((subscription) => subscription.id !== id) })

/* ───────────────────────── счета и уведомления ───────────────────────── */

export const toggleAccount = (id) => {
  set({
    accounts: state.accounts.map((account) =>
      account.id === id ? { ...account, frozen: !account.frozen } : account,
    ),
  })
}

export const markNotificationRead = (id) => {
  set({
    notifications: state.notifications.map((notification) =>
      notification.id === id ? { ...notification, isRead: true } : notification,
    ),
  })
}

export const markAllRead = () => {
  set({ notifications: state.notifications.map((notification) => ({ ...notification, isRead: true })) })
}

/* ───────────────────────── вычисления ───────────────────────── */

export const currentMonth = () => {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() }
}

export const isCurrentMonth = (isoDate) => {
  const date = new Date(isoDate)
  const { year, month } = currentMonth()
  return date.getFullYear() === year && date.getMonth() === month
}

export const monthOperations = (data) => data.operations.filter((operation) => isCurrentMonth(operation.occurredAt))

export const totalBalance = (data) => data.accounts.reduce((sum, account) => sum + account.balance, 0)

export const monthlyTotals = (data) => {
  const operations = monthOperations(data)
  const expenses = operations.filter((operation) => operation.kind === 'expense').reduce((sum, operation) => sum + operation.amount, 0)
  const incomes = operations.filter((operation) => operation.kind === 'income').reduce((sum, operation) => sum + operation.amount, 0)
  return { expenses, incomes }
}

export const mandatoryPayments = (data) => {
  const subscriptions = data.subscriptions
    .filter((subscription) => subscription.status === 'active')
    .reduce((sum, subscription) => sum + subscription.amount, 0)
  const utilities = monthOperations(data)
    .filter((operation) => operation.categoryId === 'c7')
    .reduce((sum, operation) => sum + operation.amount, 0)
  return subscriptions + utilities
}

export const freeUntilSalary = (data) => {
  const balance = totalBalance(data)
  const mandatory = mandatoryPayments(data)
  const now = new Date()
  const payday = new Date(now.getFullYear(), now.getMonth() + 1, 10)
  const daysLeft = Math.max(1, Math.ceil((payday - now) / 86400000))
  return { balance, mandatory, free: balance - mandatory, daysLeft }
}

export const categoryTotals = (data) => {
  const totals = new Map()
  monthOperations(data)
    .filter((operation) => operation.kind === 'expense')
    .forEach((operation) => {
      totals.set(operation.categoryId, (totals.get(operation.categoryId) || 0) + operation.amount)
    })

  return [...totals.entries()]
    .map(([categoryId, amount]) => ({
      category: data.categories.find((item) => item.id === categoryId),
      amount,
    }))
    .filter((item) => item.category)
    .sort((a, b) => b.amount - a.amount)
}

export const budgetState = (data) => {
  const spent = new Map(
    categoryTotals(data).map((item) => [item.category.id, item.amount]),
  )
  const items = Object.entries(data.budgets.items).map(([categoryId, limit]) => ({
    category: data.categories.find((item) => item.id === categoryId),
    limit,
    spent: spent.get(categoryId) || 0,
  })).filter((item) => item.category)

  const totalSpent = items.reduce((sum, item) => sum + item.spent, 0)
  return { items, totalSpent, totalLimit: data.budgets.totalLimit }
}

export const dynamics = (data) => {
  const now = new Date()
  const months = data.history.map((entry) => {
    const date = new Date(now.getFullYear(), now.getMonth() - entry.monthsAgo, 1)
    return { date, expenses: entry.expenses, incomes: entry.incomes }
  })
  const current = monthlyTotals(data)
  months.push({ date: new Date(now.getFullYear(), now.getMonth(), 1), ...current })
  return months
}

export const categoryById = (data, id) => data.categories.find((category) => category.id === id)
export const accountById = (data, id) => data.accounts.find((account) => account.id === id)
