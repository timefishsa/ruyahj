<script setup>
defineProps({
  title: String,
  action: { type: String, default: 'عرض الكل' },
  to: { type: String, default: '' },
})
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<template>
  <div class="flex items-center justify-between px-5 mt-6 mb-3">
    <h2 class="text-[15px] font-extrabold text-ink-900">{{ title }}</h2>
    <button
      v-if="to"
      class="tap text-[12px] font-semibold text-royal"
      @click="router.push(to)"
    >{{ action }}</button>
  </div>
</template>
