<script setup lang="ts">
import { computed } from 'vue'

import { cn } from '@/lib/utils'

const props = defineProps<{
  orientation?: 'horizontal' | 'vertical'
  class?: string
}>()

const classes = computed(() =>
  cn(
    props.orientation === 'vertical' ? 'h-full w-px' : 'h-px w-full',
    'bg-border/80',
    props.class
  )
)
</script>

<template>
  <div aria-hidden="true" :class="classes" />
</template>
