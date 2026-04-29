<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { computed } from 'vue'

import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()

const classes = computed(() =>
  cn(
    'rounded-lg border border-border/80 bg-card/85 text-card-foreground shadow-[0_18px_60px_-30px_rgba(15,23,42,0.35)] backdrop-blur',
    props.class
  )
)
</script>

<template>
  <section :class="classes">
    <slot />
  </section>
</template>
