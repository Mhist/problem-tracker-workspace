<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { computed } from 'vue'

import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()

const classes = computed(() => cn('text-sm font-semibold text-foreground', props.class))
</script>

<template>
  <label :class="classes">
    <slot />
  </label>
</template>
