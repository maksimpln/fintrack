import { request, USE_MOCK, LAST_ERROR } from './http'
import { mock } from './mock'
import type { Goal } from '../interfaces/domain'

/** Суммы — целые копейки, как и в остальных клиентах. */
export interface CreateGoalInput {
  name: string
  icon?: string
  targetAmount: number
  savedAmount?: number
  autoMonthly?: number
  deadline?: string
}

function mockGoal(input: CreateGoalInput): Goal {
  return {
    id: `local-${Date.now()}`,
    name: input.name,
    icon: input.icon ?? 'target',
    target: input.targetAmount,
    saved: input.savedAmount ?? 0,
    monthly: input.autoMonthly ?? 0,
    deadline: 'без срока',
    tone: 'accent',
  }
}

export const goalsApi = {
  async create(input: CreateGoalInput): Promise<Goal | null> {
    if (USE_MOCK) {
      if (!input.name.trim() || input.targetAmount <= 0) {
        LAST_ERROR.message = 'Проверьте название и сумму цели'
        LAST_ERROR.status = 422
        return null
      }
      return mock.addGoal(mockGoal(input))
    }
    const res = await request<{ data: Goal }>('/goals', { method: 'POST', body: input })
    return res ? res.data : null
  },

  async contribute(id: string, amount: number): Promise<boolean> {
    if (USE_MOCK) {
      if (amount <= 0) {
        LAST_ERROR.message = 'Сумма должна быть больше 0'
        LAST_ERROR.status = 422
        return false
      }
      return mock.contribute(id, amount)
    }
    return (await request(`/goals/${id}/contributions`, { method: 'POST', body: { amount } })) !== null
  },
}
