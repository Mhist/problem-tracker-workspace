<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { computed } from 'vue'
import type { VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

import { buttonVariants } from '.'

const props = defineProps<{
  class?: HTMLAttributes['class']
  variant?: VariantProps<typeof buttonVariants>['variant']
  size?: VariantProps<typeof buttonVariants>['size']
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
}>()

const classes = computed(() =>
  cn(buttonVariants({ variant: props.variant, size: props.size }), props.class)
)
</script>

<template>
  <button :type="type ?? 'button'" :class="classes" :disabled="disabled">
    <slot />
  </button>
</template>
