const baseUrl = process.env.API_BASE_URL ?? 'http://127.0.0.1:3000/api'
const suffix = Date.now()

type ApiError = {
  message?: string
}

async function apiFetch<T>(path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init)
  const json = (await response.json()) as T | ApiError

  if (!response.ok) {
    throw new Error((json as ApiError).message ?? `Request failed: ${response.status}`)
  }

  return json as T
}

async function main() {
  const email = `smoke-${suffix}@example.com`
  const password = 'Password123'

  const health = await apiFetch<{ status: string; databaseMode: string }>('/health')
  const openapi = await apiFetch<{ openapi: string; info: { title: string }; paths: Record<string, unknown> }>(
    '/openapi/json'
  )
  const register = await apiFetch<{ token: string } & { user: { id: string } }>('/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: 'Smoke User',
      email,
      password
    })
  })

  const dashboardAfterCheckIn = await apiFetch<{ todayCheckIn: { id: string } | null }>(
    '/check-ins',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${register.token}`
      },
      body: JSON.stringify({
        note: 'API smoke test check-in'
      })
    }
  )

  const dashboardAfterIssue = await apiFetch<{ issues: Array<{ id: string }> }>('/issues', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${register.token}`
    },
    body: JSON.stringify({
      title: '联调验证',
      recentProblem: '需要确认当前环境里前后端接口是否已经可以正常互通。',
      nextStepAnalysis: '先完成注册，再调用签到和问题登记接口，最后读取首页数据。',
      solution: '保留这套 smoke test，后续启动服务后可以直接复用它验证基础链路。'
    })
  })

  const dashboard = await apiFetch<{ issues: Array<{ id: string }>; recentCheckIns: Array<{ id: string }> }>(
    '/dashboard',
    {
      headers: {
        Authorization: `Bearer ${register.token}`
      }
    }
  )

  console.log(
    JSON.stringify(
      {
        health,
        openapiTitle: openapi.info.title,
        openapiPathCount: Object.keys(openapi.paths).length,
        registeredUserId: register.user.id,
        hasTodayCheckIn: Boolean(dashboardAfterCheckIn.todayCheckIn),
        issueCount: dashboardAfterIssue.issues.length,
        dashboardIssueCount: dashboard.issues.length,
        dashboardCheckInCount: dashboard.recentCheckIns.length
      },
      null,
      2
    )
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
