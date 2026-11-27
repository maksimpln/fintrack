/* Доменные типы. Деньги — целые копейки, форматирование только на клиенте. */

export type OperationKind = 'expense' | 'income' | 'transfer'
export type AccountKind = 'card' | 'cash' | 'savings'

export interface User {
  id: string
  name: string
  email: string
}

export interface Account {
  id: string
  kind: AccountKind
  name: string
  bank?: string
  last4?: string
  balance: number
  isFrozen?: boolean
}

export interface Category {
  id: string
  name: string
  icon: string
  kind: 'expense' | 'income'
}

export interface Operation {
  id: string
  accountId: string
  categoryId: string
  kind: Exclude<OperationKind, 'transfer'>
  amount: number
  occurredAt: string
  merchant: string
  note?: string
  status: 'done' | 'pending'
}

export interface OperationWithRefs extends Operation {
  category?: Category
  account?: Account
}

export interface BudgetItem {
  categoryId: string
  category?: { id: string; name: string; icon: string }
  limit: number
  spent: number
}

export interface CashbackEntry {
  id: string
  amount: number
  rate: number
  category: string
  createdAt: string
}

export interface Cashback {
  total: number
  points: number
  entries?: CashbackEntry[]
  months: Array<{ label: string; amount: number }>
}

export interface Budget {
  period: string
  totalLimit: number
  totalSpent: number
  items: BudgetItem[]
}

export interface Goal {
  id: string
  name: string
  target: number
  saved: number
  monthly: number
  deadline: string
  icon: string
  tone: 'accent' | 'ink' | 'warning' | 'muted'
}

export interface Subscription {
  id: string
  name: string
  amount: number
  period: string
  nextChargeAt: string
  status: 'active' | 'paused'
}

export interface Notification {
  id: string
  type: 'operation' | 'budget' | 'goal' | 'system'
  title: string
  body: string
  time: string
  isRead: boolean
}

export interface Summary {
  expenses: number
  incomes: number
  balance: number
  avgPerDay: number
  prevExpenses: number
}

export interface ApiList<T> { items: T[]; total: number; page: number; limit: number }
