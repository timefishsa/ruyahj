<script setup>
import { useGreeting } from '@/composables/useGreeting'
import BrandMark from './BrandMark.vue'
import AppIcon from './ui/AppIcon.vue'

const { greeting } = useGreeting()
</script>

<template>
  <header class="flex items-center justify-between px-5 pt-2 pb-4">
    <BrandMark :size="44" />

    <div class="flex items-center gap-3">
      <div class="text-end leading-tight">
        <div class="flex items-center justify-end gap-1.5">
          <span class="text-[15px] font-bold text-ink-900">{{ greeting.text }}</span>
          <AppIcon :name="greeting.icon" :size="16" class="text-gold" />
        </div>
        <div class="text-[11px] text-ink-500">مرحبًا بك</div>
      </div>
      <button
        class="tap relative w-11 h-11 rounded-full bg-white shadow-soft grid place-items-center ring-1 ring-ink-100"
        aria-label="تسجيل الدخول"
      >
        <AppIcon name="user" :size="20" class="text-royal" />
        <span class="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-semibold text-royal whitespace-nowrap bg-white px-1.5 rounded-full shadow-soft ring-1 ring-ink-100">
          تسجيل الدخول
        </span>
      </button>
    </div>
  </header>
</template>
