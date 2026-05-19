<script setup>
import { useRouter } from 'vue-router'
import AppIcon from './ui/AppIcon.vue'

defineProps({
  title: { type: String, required: true },
  showBack: { type: Boolean, default: true },
  trailingIcon: { type: String, default: 'chevron-down' },
})

const router = useRouter()
</script>

<template>
  <header class="flex items-center justify-between px-5 pt-2 pb-3">
    <button
      class="tap w-10 h-10 rounded-full bg-white shadow-soft grid place-items-center text-ink-700 ring-1 ring-ink-100"
      @click="router.back()"
      :aria-label="'رجوع'"
    >
      <AppIcon name="chevron-right" :size="20" />
    </button>
    <h1 class="text-[17px] font-bold text-ink-900 flex items-center gap-2">
      {{ title }}
      <AppIcon :name="trailingIcon" :size="18" class="text-ink-500" />
    </h1>
    <div class="w-10 h-10 opacity-0"></div>
  </header>
</template>
