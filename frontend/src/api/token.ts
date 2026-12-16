/* Токены живут вне React: их читает http-слой, пишет auth-провайдер. */
let accessToken: string | null = sessionStorage.getItem('balans.access')
let refreshToken: string | null = sessionStorage.getItem('balans.refresh')

export const tokenStore = {
  get: () => accessToken,
  set(token: string | null) {
    accessToken = token
    if (token) sessionStorage.setItem('balans.access', token)
    else sessionStorage.removeItem('balans.access')
  },
  getRefresh: () => refreshToken,
  setRefresh(token: string | null) {
    refreshToken = token
    if (token) sessionStorage.setItem('balans.refresh', token)
    else sessionStorage.removeItem('balans.refresh')
  },
  clear() {
    tokenStore.set(null)
    tokenStore.setRefresh(null)
  },
}
