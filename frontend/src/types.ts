export type User = {
  id: string
  name: string
  email: string
  createdAt: string
}

export type CheckIn = {
  id: string
  note: string | null
  date: string
  createdAt: string
}

export type IssueRecord = {
  id: string
  title: string
  recentProblem: string
  nextStepAnalysis: string
  solution: string
  createdAt: string
}

export type DashboardPayload = {
  profile: User
  todayCheckIn: CheckIn | null
  recentCheckIns: CheckIn[]
  issues: IssueRecord[]
}

export type AuthResponse = {
  token: string
  user: User
}

export type ApiError = {
  message: string
  detail?: string
}
