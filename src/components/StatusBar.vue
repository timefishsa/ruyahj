<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
const time = ref('9:41')
let timer
function update() {
  const d = new Date()
  const h = d.getHours()
  const m = d.getMinutes().toString().padStart(2, '0')
  time.value = `${h}:${m}`
}
onMounted(() => { update(); timer = setInterval(update, 30000) })
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="flex items-center justify-between px-5 pt-3 pb-1 text-[12px] font-semibold text-ink-900">
    <span>{{ time }}</span>
    <div class="flex items-center gap-1.5">
      <!-- Signal -->
      <svg width="16" height="10" viewBox="0 0 16 10" fill="currentColor"><rect x="0" y="7" width="2.5" height="3" rx="0.5"/><rect x="4" y="5" width="2.5" height="5" rx="0.5"/><rect x="8" y="2.5" width="2.5" height="7.5" rx="0.5"/><rect x="12" y="0" width="2.5" height="10" rx="0.5"/></svg>
      <!-- Wifi -->
      <svg width="15" height="11" viewBox="0 0 15 11" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 4a10 10 0 0 1 13 0"/><path d="M3 6.5a7 7 0 0 1 9 0"/><path d="M5.5 9a3 3 0 0 1 4 0"/></svg>
      <!-- Battery -->
      <div class="flex items-center"><div class="w-6 h-3 rounded-[3px] ring-1 ring-ink-900 p-[1px]"><div class="h-full w-[85%] rounded-[1.5px] bg-ink-900"></div></div><div class="w-[2px] h-1.5 rounded-r-[1px] bg-ink-900"></div></div>
    </div>
  </div>
</template>
