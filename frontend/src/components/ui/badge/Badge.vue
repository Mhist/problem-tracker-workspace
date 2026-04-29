<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { computed } from 'vue'
import type { VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

import { badgeVariants } from '.'

const props = defineProps<{
  class?: HTMLAttributes['class']
  variant?: VariantProps<typeof badgeVariants>['variant']
}>()

const classes = computed(() => cn(badgeVariants({ variant: props.variant }), props.class))
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>
