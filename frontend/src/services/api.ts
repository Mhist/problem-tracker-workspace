import type { ApiError, AuthResponse, DashboardPayload, User } from '@/types'

const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  `${window.location.protocol}//${window.location.hostname}:3000/api`

async function request<T>(path: string, init?: RequestInit, token?: string) {
  const headers = new Headers(init?.headers)

  if (!headers.has('Content-Type') && init?.body) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers
  })

  const payload = (await response.json()) as T | ApiError

  if (!response.ok) {
    throw new Error((payload as ApiError).message || '请求失败')
  }

  return payload as T
}

export const api = {
  login(payload: { email: string; password: string }) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },
  register(payload: { name: string; email: string; password: string }) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },
  fetchMe(token: string) {
    return request<{ user: User }>('/auth/me', undefined, token)
  },
  fetchDashboard(token: string) {
    return request<DashboardPayload>('/dashboard', undefined, token)
  },
  createCheckIn(payload: { note: string }, token: string) {
    return request<DashboardPayload>(
      '/check-ins',
      {
        method: 'POST',
        body: JSON.stringify(payload)
      },
      token
    )
  },
  createIssue(
    payload: {
      title: string
      recentProblem: string
      nextStepAnalysis: string
      solution: string
    },
    token: string
  ) {
    return request<DashboardPayload>(
      '/issues',
      {
        method: 'POST',
        body: JSON.stringify(payload)
      },
      token
    )
  }
}
