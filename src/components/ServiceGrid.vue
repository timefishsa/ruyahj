<script setup>
import { useRouter } from 'vue-router'
import AppIcon from './ui/AppIcon.vue'

defineProps({
  services: { type: Array, required: true },
})

const router = useRouter()
</script>

<template>
  <section class="mt-5 px-5">
    <div class="grid grid-cols-4 gap-3">
      <button
        v-for="s in services"
        :key="s.id"
        @click="router.push(s.to)"
        class="tap flex flex-col items-center gap-2 py-4 px-2 bg-white rounded-2xl shadow-soft ring-1 ring-ink-100"
      >
        <span class="w-11 h-11 grid place-items-center rounded-xl bg-royal-50 text-royal">
          <AppIcon :name="s.icon" :size="22" />
        </span>
        <span class="text-[11px] font-semibold text-ink-700 text-center leading-tight">{{ s.title }}</span>
      </button>
    </div>
  </section>
</template>
