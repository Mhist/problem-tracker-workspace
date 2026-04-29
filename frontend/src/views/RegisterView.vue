<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { NotebookPen, ShieldCheck, Sparkles } from 'lucide-vue-next'
import { z } from 'zod'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const schema = z
  .object({
    name: z.string().min(2, '姓名至少 2 个字符').max(40, '姓名最多 40 个字符'),
    email: z.string().email('请输入有效邮箱'),
    password: z.string().min(8, '密码至少 8 位'),
    confirmPassword: z.string().min(8, '请再次输入密码')
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: '两次输入的密码不一致'
  })

const form = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: ''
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
    await authStore.register({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password
    })
    await router.push({ name: 'dashboard' })
  } catch (error) {
    submitError.value = error instanceof Error ? error.message : '注册失败'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="surface-grid min-h-screen">
    <div class="container flex min-h-screen items-center py-10">
      <div class="grid w-full gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>注册</CardTitle>
            <CardDescription>创建一个账号，马上开始记录。</CardDescription>
          </CardHeader>
          <CardContent>
            <form class="space-y-5" @submit.prevent="onSubmit">
              <div class="space-y-2">
                <Label for="name">姓名</Label>
                <Input id="name" v-model="form.name" placeholder="例如：张三" />
                <p v-if="errors.name?.[0]" class="text-sm text-destructive">{{ errors.name[0] }}</p>
              </div>

              <div class="space-y-2">
                <Label for="email">邮箱</Label>
                <Input id="email" v-model="form.email" type="email" placeholder="name@example.com" />
                <p v-if="errors.email?.[0]" class="text-sm text-destructive">{{ errors.email[0] }}</p>
              </div>

              <div class="grid gap-5 md:grid-cols-2">
                <div class="space-y-2">
                  <Label for="password">密码</Label>
                  <Input id="password" v-model="form.password" type="password" placeholder="至少 8 位" />
                  <p v-if="errors.password?.[0]" class="text-sm text-destructive">{{ errors.password[0] }}</p>
                </div>

                <div class="space-y-2">
                  <Label for="confirmPassword">确认密码</Label>
                  <Input
                    id="confirmPassword"
                    v-model="form.confirmPassword"
                    type="password"
                    placeholder="再次输入密码"
                  />
                  <p v-if="errors.confirmPassword?.[0]" class="text-sm text-destructive">
                    {{ errors.confirmPassword[0] }}
                  </p>
                </div>
              </div>

              <p v-if="submitError" class="rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {{ submitError }}
              </p>

              <Button class="w-full" size="lg" :disabled="isSubmitting" type="submit">
                {{ isSubmitting ? '注册中...' : '创建账号' }}
              </Button>
            </form>

            <p class="mt-5 text-sm text-muted-foreground">
              已经有账号？
              <RouterLink class="font-semibold text-primary" to="/login">去登录</RouterLink>
            </p>
          </CardContent>
        </Card>

        <section class="rounded-lg border border-border/80 bg-white/72 p-8 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.3)] backdrop-blur">
          <Badge class="mb-4" variant="outline">工作记录台</Badge>
          <h1 class="max-w-xl text-4xl font-bold leading-tight md:text-5xl">把问题说清楚，后续动作就会顺很多。</h1>
          <p class="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
            这个首页不是展示页，而是一个直接可用的工作界面。你可以签到、写下最近遇到的问题，再把下一步分析和解决方案整理成一套连续记录。
          </p>

          <div class="mt-8 grid gap-4 md:grid-cols-3">
            <div class="rounded-lg border border-border bg-card/80 p-4">
              <NotebookPen class="h-5 w-5 text-primary" />
              <p class="mt-3 text-sm font-semibold">问题输入区</p>
              <p class="mt-1 text-sm leading-6 text-muted-foreground">为最近面临的问题保留更大的输入空间。</p>
            </div>
            <div class="rounded-lg border border-border bg-card/80 p-4">
              <ShieldCheck class="h-5 w-5 text-primary" />
              <p class="mt-3 text-sm font-semibold">字段校验</p>
              <p class="mt-1 text-sm leading-6 text-muted-foreground">前后端都会校验，避免脏数据直接进库。</p>
            </div>
            <div class="rounded-lg border border-border bg-card/80 p-4">
              <Sparkles class="h-5 w-5 text-primary" />
              <p class="mt-3 text-sm font-semibold">联调用法</p>
              <p class="mt-1 text-sm leading-6 text-muted-foreground">注册后立刻进入首页，接口调用会直接走后端。</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  </main>
</template>
