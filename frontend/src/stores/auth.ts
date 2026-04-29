import { defineStore } from 'pinia'

import { api } from '@/services/api'
import type { AuthResponse, DashboardPayload, User } from '@/types'

const storageKey = 'problem-tracker-token'

type AuthState = {
  token: string
  user: User | null
  dashboard: DashboardPayload | null
  ready: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: '',
    user: null,
    dashboard: null,
    ready: false
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user)
  },
  actions: {
    hydrateToken() {
      if (this.token) {
        return
      }

      this.token = localStorage.getItem(storageKey) || ''
    },
    async hydrate() {
      if (this.ready) {
        return
      }

      this.hydrateToken()

      if (!this.token) {
        this.ready = true
        return
      }

      try {
        await Promise.all([this.refreshProfile(), this.refreshDashboard()])
      } catch {
        this.logout()
      } finally {
        this.ready = true
      }
    },
    setSession(payload: AuthResponse) {
      this.token = payload.token
      this.user = payload.user
      localStorage.setItem(storageKey, payload.token)
    },
    async login(payload: { email: string; password: string }) {
      const session = await api.login(payload)
      this.setSession(session)
      await this.refreshDashboard()
      return session
    },
    async register(payload: { name: string; email: string; password: string }) {
      const session = await api.register(payload)
      this.setSession(session)
      await this.refreshDashboard()
      return session
    },
    async refreshProfile() {
      if (!this.token) {
        return
      }

      const payload = await api.fetchMe(this.token)
      this.user = payload.user
      return payload.user
    },
    async refreshDashboard() {
      if (!this.token) {
        return
      }

      const dashboard = await api.fetchDashboard(this.token)
      this.dashboard = dashboard
      this.user = dashboard.profile
      return dashboard
    },
    async checkIn(note: string) {
      if (!this.token) {
        throw new Error('请先登录')
      }

      const dashboard = await api.createCheckIn({ note }, this.token)
      this.dashboard = dashboard
      this.user = dashboard.profile
      return dashboard
    },
    async createIssue(payload: {
      title: string
      recentProblem: string
      nextStepAnalysis: string
      solution: string
    }) {
      if (!this.token) {
        throw new Error('请先登录')
      }

      const dashboard = await api.createIssue(payload, this.token)
      this.dashboard = dashboard
      this.user = dashboard.profile
      return dashboard
    },
    logout() {
      this.token = ''
      this.user = null
      this.dashboard = null
      this.ready = true
      localStorage.removeItem(storageKey)
    }
  }
})
