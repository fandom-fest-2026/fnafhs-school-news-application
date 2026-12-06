import { reactive, readonly } from 'vue'
import { configureCredentials, request } from '../../shared/infrastructure/http'
import type { Actor, SessionTokens } from '../domain/models'

const state = reactive<{ actor: Actor | null; busy: boolean }>({ actor: null, busy: false })
let tokens: SessionTokens | null = null
let generation = 0
let refreshing: Promise<boolean> | null = null
export const session = readonly(state)
export function clearSession() {
  generation++
  tokens = null
  state.actor = null
}
async function refresh(): Promise<boolean> {
  if (!tokens) return false
  if (refreshing) return refreshing
  const current = generation,
    refreshToken = tokens.refreshToken
  refreshing = (async () => {
    try {
      const next = await request<SessionTokens>('/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
        authenticated: false,
      })
      if (current !== generation) return false
      tokens = next
      return true
    } catch {
      if (current === generation) clearSession()
      return false
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}
configureCredentials({
  token: () => tokens?.accessToken || null,
  revision: () => generation,
  refresh,
  clear: clearSession,
})
export async function signIn(email: string, password: string) {
  state.busy = true
  clearSession()
  const current = generation
  try {
    const next = await request<SessionTokens>('/auth/login', {
      method: 'POST',
      body: { email: email.trim(), password },
      authenticated: false,
    })
    if (current !== generation) return
    tokens = next
    const actor = await request<Actor>('/auth/me')
    if (current === generation) state.actor = actor
  } catch (error) {
    if (current === generation) clearSession()
    throw error
  } finally {
    state.busy = false
  }
}
export async function signOut() {
  try {
    if (tokens) await request('/auth/logout', { method: 'POST' })
  } finally {
    clearSession()
  }
}
