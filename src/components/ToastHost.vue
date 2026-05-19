<script setup>
import { useToast } from '@/composables/useToast'
import AppIcon from './ui/AppIcon.vue'
const { toasts } = useToast()
</script>

<template>
  <div class="fixed inset-x-0 top-3 z-[80] flex flex-col items-center gap-2 pointer-events-none">
    <transition-group name="fade" tag="div" class="flex flex-col items-center gap-2">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto bg-white text-ink-900 text-sm font-medium px-4 py-2.5 rounded-full shadow-card flex items-center gap-2 ring-1 ring-ink-100"
      >
        <AppIcon name="check" :size="16" class="text-emerald-500" />
        {{ t.message }}
      </div>
    </transition-group>
  </div>
</template>
