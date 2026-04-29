<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Copy, QrCode, Smartphone, X } from 'lucide-vue-next'
import QRCode from 'qrcode'

import { Button } from '@/components/ui/button'

const route = useRoute()
const isOpen = ref(false)
const qrImage = ref('')
const copied = ref(false)

const configuredBase = computed(() =>
  String(import.meta.env.VITE_MOBILE_BASE_URL || '').replace(/\/$/, '')
)

const currentBase = computed(() => window.location.origin)

const previewBase = computed(() => configuredBase.value || currentBase.value)

const previewUrl = computed(() => {
  const base = `${previewBase.value}/`
  return new URL(route.fullPath, base).toString()
})

watch(
  previewUrl,
  async (url) => {
    qrImage.value = await QRCode.toDataURL(url, {
      width: 220,
      margin: 1,
      color: {
        dark: '#1f2937',
        light: '#ffffff'
      }
    })
  },
  { immediate: true }
)

async function copyUrl() {
  await navigator.clipboard.writeText(previewUrl.value)
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 1400)
}
</script>

<template>
  <div class="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
    <div
      v-if="isOpen"
      class="w-[280px] rounded-lg border border-border bg-white/95 p-4 text-left shadow-[0_24px_80px_-30px_rgba(15,23,42,0.45)] backdrop-blur"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-sm font-bold text-foreground">手机预览</p>
          <p class="mt-1 text-xs leading-5 text-muted-foreground">扫描当前页面</p>
        </div>
        <Button aria-label="关闭二维码" size="icon" variant="ghost" @click="isOpen = false">
          <X class="h-4 w-4" />
        </Button>
      </div>

      <div class="mt-4 rounded-md border border-border bg-white p-3">
        <img v-if="qrImage" :src="qrImage" alt="当前页面二维码" class="mx-auto h-[220px] w-[220px]" />
      </div>

      <p class="mt-3 break-all rounded-md bg-muted px-3 py-2 text-xs leading-5 text-muted-foreground">
        {{ previewUrl }}
      </p>

      <Button class="mt-3 w-full" size="sm" variant="outline" @click="copyUrl">
        <Copy class="h-4 w-4" />
        {{ copied ? '已复制' : '复制链接' }}
      </Button>
    </div>

    <Button
      aria-label="打开手机预览二维码"
      class="h-12 w-12 rounded-full shadow-[0_18px_50px_-18px_rgba(15,23,42,0.5)]"
      size="icon"
      title="手机预览"
      @click="isOpen = !isOpen"
    >
      <QrCode v-if="!isOpen" class="h-5 w-5" />
      <Smartphone v-else class="h-5 w-5" />
    </Button>
  </div>
</template>
