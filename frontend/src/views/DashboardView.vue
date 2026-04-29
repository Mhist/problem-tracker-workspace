<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { CalendarCheck2, ClipboardList, LogOut, Route, SquarePen } from 'lucide-vue-next'
import { z } from 'zod'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Separator from '@/components/ui/separator/Separator.vue'
import Textarea from '@/components/ui/textarea/Textarea.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const { dashboard, user, ready } = storeToRefs(authStore)

const checkInSchema = z.object({
  note: z.string().max(240, '签到备注最多 240 个字符')
})

const issueSchema = z.object({
  title: z.string().min(2, '标题至少 2 个字符').max(80, '标题最多 80 个字符'),
  recentProblem: z.string().min(10, '请把最近面临的问题写得更具体一些'),
  nextStepAnalysis: z.string().min(10, '请补充下一步分析'),
  solution: z.string().min(10, '请补充解决方案')
})

const checkInForm = reactive({
  note: ''
})

const issueForm = reactive({
  title: '',
  recentProblem: '',
  nextStepAnalysis: '',
  solution: ''
})

const checkInError = ref('')
const issueError = ref('')
const checkInSubmitting = ref(false)
const issueSubmitting = ref(false)
const issueFieldErrors = ref<Record<string, string[] | undefined>>({})

const hasCheckedInToday = computed(() => Boolean(dashboard.value?.todayCheckIn))
const formattedToday = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'full'
}).format(new Date())

function formatDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

async function loadDashboard() {
  if (!dashboard.value && authStore.isAuthenticated) {
    await authStore.refreshDashboard()
  }
}

async function submitCheckIn() {
  const parsed = checkInSchema.safeParse(checkInForm)

  if (!parsed.success) {
    checkInError.value = parsed.error.flatten().fieldErrors.note?.[0] || '签到信息有误'
    return
  }

  checkInError.value = ''
  checkInSubmitting.value = true

  try {
    await authStore.checkIn(parsed.data.note)
    checkInForm.note = ''
  } catch (error) {
    checkInError.value = error instanceof Error ? error.message : '签到失败'
  } finally {
    checkInSubmitting.value = false
  }
}

async function submitIssue() {
  const parsed = issueSchema.safeParse(issueForm)

  if (!parsed.success) {
    issueFieldErrors.value = parsed.error.flatten().fieldErrors
    return
  }

  issueFieldErrors.value = {}
  issueError.value = ''
  issueSubmitting.value = true

  try {
    await authStore.createIssue(parsed.data)
    issueForm.title = ''
    issueForm.recentProblem = ''
    issueForm.nextStepAnalysis = ''
    issueForm.solution = ''
  } catch (error) {
    issueError.value = error instanceof Error ? error.message : '提交失败'
  } finally {
    issueSubmitting.value = false
  }
}

function logout() {
  authStore.logout()
  router.push({ name: 'login' })
}

onMounted(async () => {
  await loadDashboard()
})
</script>

<template>
  <main class="surface-grid min-h-screen pb-12">
    <div class="container py-8">
      <header class="flex flex-col gap-5 rounded-lg border border-border/80 bg-white/70 p-6 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.28)] backdrop-blur lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Badge variant="outline">今日工作台</Badge>
          <h1 class="mt-3 text-3xl font-bold md:text-4xl">
            {{ user?.name || '欢迎回来' }}，今天先签到，再把问题理顺。
          </h1>
          <p class="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            {{ formattedToday }}。首页已经接上后端接口，签到、问题记录和首页数据都会实时刷新。
          </p>
        </div>

        <div class="flex items-center gap-3">
          <div class="rounded-lg border border-border bg-card/80 px-4 py-3 text-sm text-muted-foreground">
            <p class="font-semibold text-foreground">{{ user?.email }}</p>
            <p>{{ dashboard?.issues.length || 0 }} 条问题记录</p>
          </div>
          <Button variant="outline" @click="logout">
            <LogOut class="h-4 w-4" />
            退出
          </Button>
        </div>
      </header>

      <div v-if="!ready" class="mt-8 rounded-lg border border-border bg-card/70 p-6 text-sm text-muted-foreground">
        正在加载首页数据...
      </div>

      <div v-else class="mt-8 grid gap-6 xl:grid-cols-[0.9fr_1.1fr_0.85fr]">
        <Card>
          <CardHeader>
            <div class="flex items-center justify-between gap-3">
              <div>
                <CardTitle>今日签到</CardTitle>
                <CardDescription>确认今天已经开始推进，并留下一句状态说明。</CardDescription>
              </div>
              <CalendarCheck2 class="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div v-if="dashboard?.todayCheckIn" class="rounded-lg border border-primary/20 bg-primary/10 p-4">
              <p class="text-sm font-semibold text-primary">今天已签到</p>
              <p class="mt-2 text-sm leading-6 text-foreground">
                {{ dashboard.todayCheckIn.note || '本次签到没有填写备注。' }}
              </p>
              <p class="mt-3 text-xs text-muted-foreground">
                记录时间：{{ formatDate(dashboard.todayCheckIn.createdAt) }}
              </p>
            </div>

            <form class="mt-5 space-y-4" @submit.prevent="submitCheckIn">
              <div class="space-y-2">
                <Label for="check-in-note">签到备注</Label>
                <Textarea
                  id="check-in-note"
                  v-model="checkInForm.note"
                  :disabled="hasCheckedInToday || checkInSubmitting"
                  class="min-h-[160px]"
                  maxlength="240"
                  placeholder="例如：今天先梳理接口联调，再把首页表单全部打通。"
                />
              </div>

              <p v-if="checkInError" class="text-sm text-destructive">{{ checkInError }}</p>

              <Button class="w-full" :disabled="hasCheckedInToday || checkInSubmitting" type="submit">
                {{ hasCheckedInToday ? '今天已签到' : checkInSubmitting ? '提交中...' : '完成签到' }}
              </Button>
            </form>

            <Separator class="my-6" />

            <div>
              <p class="text-sm font-semibold text-foreground">最近签到</p>
              <div class="mt-3 space-y-3">
                <div
                  v-for="item in dashboard?.recentCheckIns || []"
                  :key="item.id"
                  class="rounded-lg border border-border bg-white/70 p-3"
                >
                  <div class="flex items-center justify-between gap-3">
                    <p class="text-sm font-semibold">{{ item.date }}</p>
                    <Badge variant="secondary">签到</Badge>
                  </div>
                  <p class="mt-2 text-sm leading-6 text-muted-foreground">
                    {{ item.note || '未填写备注。' }}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div class="flex items-center justify-between gap-3">
              <div>
                <CardTitle>问题记录与分析</CardTitle>
                <CardDescription>把最近面临的问题、下一步分析和解决方案连续写下来。</CardDescription>
              </div>
              <SquarePen class="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <form class="space-y-5" @submit.prevent="submitIssue">
              <div class="space-y-2">
                <Label for="title">问题标题</Label>
                <Input id="title" v-model="issueForm.title" maxlength="80" placeholder="例如：登录后首页联调状态检查" />
                <p v-if="issueFieldErrors.title?.[0]" class="text-sm text-destructive">
                  {{ issueFieldErrors.title[0] }}
                </p>
              </div>

              <div class="space-y-2">
                <Label for="recentProblem">最近面临的问题</Label>
                <Textarea
                  id="recentProblem"
                  v-model="issueForm.recentProblem"
                  class="min-h-[220px]"
                  maxlength="2000"
                  placeholder="把当前卡住的上下文、影响范围和你已经尝试过的方向写清楚。"
                />
                <p v-if="issueFieldErrors.recentProblem?.[0]" class="text-sm text-destructive">
                  {{ issueFieldErrors.recentProblem[0] }}
                </p>
              </div>

              <div class="grid gap-5 lg:grid-cols-2">
                <div class="space-y-2">
                  <Label for="nextStepAnalysis">下一步分析</Label>
                  <Textarea
                    id="nextStepAnalysis"
                    v-model="issueForm.nextStepAnalysis"
                    class="min-h-[180px]"
                    maxlength="1200"
                    placeholder="拆解下一步该怎么排查、验证和推进。"
                  />
                  <p v-if="issueFieldErrors.nextStepAnalysis?.[0]" class="text-sm text-destructive">
                    {{ issueFieldErrors.nextStepAnalysis[0] }}
                  </p>
                </div>

                <div class="space-y-2">
                  <Label for="solution">解决方案</Label>
                  <Textarea
                    id="solution"
                    v-model="issueForm.solution"
                    class="min-h-[180px]"
                    maxlength="1200"
                    placeholder="写出准备执行的解决路径、落地动作和预期结果。"
                  />
                  <p v-if="issueFieldErrors.solution?.[0]" class="text-sm text-destructive">
                    {{ issueFieldErrors.solution[0] }}
                  </p>
                </div>
              </div>

              <p v-if="issueError" class="rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {{ issueError }}
              </p>

              <Button size="lg" :disabled="issueSubmitting" type="submit">
                <Route class="h-4 w-4" />
                {{ issueSubmitting ? '保存中...' : '保存问题记录' }}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div class="flex items-center justify-between gap-3">
              <div>
                <CardTitle>最近记录</CardTitle>
                <CardDescription>保留最新的问题条目，方便回顾和继续推进。</CardDescription>
              </div>
              <ClipboardList class="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div
                v-for="item in dashboard?.issues || []"
                :key="item.id"
                class="rounded-lg border border-border bg-white/70 p-4"
              >
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <p class="text-sm font-semibold text-foreground">{{ item.title }}</p>
                    <p class="mt-1 text-xs text-muted-foreground">{{ formatDate(item.createdAt) }}</p>
                  </div>
                  <Badge>问题</Badge>
                </div>

                <Separator class="my-3" />

                <div class="space-y-3 text-sm leading-6">
                  <div>
                    <p class="font-semibold text-foreground">最近问题</p>
                    <p class="text-muted-foreground">{{ item.recentProblem }}</p>
                  </div>
                  <div>
                    <p class="font-semibold text-foreground">下一步分析</p>
                    <p class="text-muted-foreground">{{ item.nextStepAnalysis }}</p>
                  </div>
                  <div>
                    <p class="font-semibold text-foreground">解决方案</p>
                    <p class="text-muted-foreground">{{ item.solution }}</p>
                  </div>
                </div>
              </div>

              <div
                v-if="dashboard && dashboard.issues.length === 0"
                class="rounded-lg border border-dashed border-border bg-white/55 p-5 text-sm leading-6 text-muted-foreground"
              >
                这里还没有问题记录。先在中间把最近卡住的事情写下来，首页会立刻刷新。
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </main>
</template>
