<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ChartNoAxesGantt, CircleCheckBig, KeyRound } from 'lucide-vue-next'
import { z } from 'zod'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const schema = z.object({
  email: z.string().email('请输入有效邮箱'),
  password: z.string().min(8, '密码至少 8 位')
})

const form = reactive({
  email: '',
  password: ''
})

const errors = ref<Record<string, string[] | undefined>>({})
const submitError = ref('')
const isSubmitting = ref(false)

async function onSubmit() {
  const parsed = schema.safeParse(form)

  if (!parsed.success) {
    errors.value = parsed.error.flatten().fieldErrors
    return
  }

  errors.value = {}
  submitError.value = ''
  isSubmitting.value = true

  try {
    await authStore.login(parsed.data)
    await router.push({ name: 'dashboard' })
  } catch (error) {
    submitError.value = error instanceof Error ? error.message : '登录失败'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="surface-grid min-h-screen">
    <div class="container flex min-h-screen items-center py-10">
      <div class="grid w-full gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section class="rounded-lg border border-border/80 bg-white/70 p-8 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.3)] backdrop-blur">
          <Badge class="mb-4" variant="outline">Vue 3 + Elysia</Badge>
          <h1 class="max-w-xl text-4xl font-bold leading-tight text-foreground md:text-5xl">
            把每日签到、问题沉淀和下一步方案放进同一个工作台。
          </h1>
          <p class="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
            登录后就能完成签到、记录最近遇到的问题，并把下一步分析和解决方案整理成可追溯的工作记录。
          </p>
          <div class="mt-8 grid gap-4 sm:grid-cols-3">
            <div class="rounded-lg border border-border bg-card/80 p-4">
              <CircleCheckBig class="h-5 w-5 text-primary" />
              <p class="mt-3 text-sm font-semibold">每日签到</p>
              <p class="mt-1 text-sm leading-6 text-muted-foreground">确认当天节奏，补一句状态说明。</p>
            </div>
            <div class="rounded-lg border border-border bg-card/80 p-4">
              <ChartNoAxesGantt class="h-5 w-5 text-primary" />
              <p class="mt-3 text-sm font-semibold">问题沉淀</p>
              <p class="mt-1 text-sm leading-6 text-muted-foreground">大块输入区专门留给最近面临的问题。</p>
            </div>
            <div class="rounded-lg border border-border bg-card/80 p-4">
              <KeyRound class="h-5 w-5 text-primary" />
              <p class="mt-3 text-sm font-semibold">解决方案</p>
              <p class="mt-1 text-sm leading-6 text-muted-foreground">按步骤拆解并保留结论，后面回看很方便。</p>
            </div>
          </div>
        </section>

        <Card class="overflow-hidden">
          <CardHeader>
            <CardTitle>登录</CardTitle>
            <CardDescription>使用邮箱和密码进入工作台。</CardDescription>
          </CardHeader>
          <CardContent>
            <form class="space-y-5" @submit.prevent="onSubmit">
              <div class="space-y-2">
                <Label for="email">邮箱</Label>
                <Input id="email" v-model="form.email" type="email" placeholder="name@example.com" />
                <p v-if="errors.email?.[0]" class="text-sm text-destructive">{{ errors.email[0] }}</p>
              </div>

              <div class="space-y-2">
                <Label for="password">密码</Label>
                <Input id="password" v-model="form.password" type="password" placeholder="至少 8 位" />
                <p v-if="errors.password?.[0]" class="text-sm text-destructive">{{ errors.password[0] }}</p>
              </div>

              <p v-if="submitError" class="rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {{ submitError }}
              </p>

              <Button class="w-full" size="lg" :disabled="isSubmitting" type="submit">
                {{ isSubmitting ? '登录中...' : '进入首页' }}
              </Button>
            </form>

            <p class="mt-5 text-sm text-muted-foreground">
              还没有账号？
              <RouterLink class="font-semibold text-primary" to="/register">去注册</RouterLink>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  </main>
</template>
