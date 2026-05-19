<script setup>
import { ref } from 'vue'
import AppIcon from './ui/AppIcon.vue'
import { useWhatsApp } from '@/composables/useWhatsApp'

const open = ref(false)
const { sendMessage } = useWhatsApp()

const actions = [
  { id: 'wa', icon: 'whatsapp', label: 'واتساب', color: 'bg-emerald-500', run: () => sendMessage('مرحبًا رؤية، أرغب بالاستفسار') },
  { id: 'call', icon: 'phone', label: 'اتصال', color: 'bg-royal', run: () => (window.location.href = 'tel:+967774786786') },
  { id: 'ig', icon: 'sparkles', label: 'انستقرام', color: 'bg-gradient-to-br from-[#FEDA75] via-[#FA7E1E] to-[#D62976]', run: () => window.open('#', '_blank') },
]
</script>

<template>
  <div class="fixed left-4 bottom-28 z-30">
    <transition-group name="fade" tag="div" class="flex flex-col gap-2 mb-2 items-start">
      <button
        v-for="(a, i) in actions"
        v-show="open"
        :key="a.id"
        @click="a.run()"
        class="tap flex items-center gap-2 pr-3 pl-1 py-1 rounded-full bg-white shadow-card ring-1 ring-ink-100"
        :style="{ transitionDelay: i * 30 + 'ms' }"
      >
        <span class="w-8 h-8 grid place-items-center rounded-full text-white" :class="a.color">
          <AppIcon :name="a.icon" :size="16" />
        </span>
        <span class="text-[12px] font-semibold text-ink-800">{{ a.label }}</span>
      </button>
    </transition-group>

    <button
      @click="open = !open"
      class="tap w-12 h-12 grid place-items-center rounded-full bg-gradient-to-br from-royal to-royal-600 text-white shadow-float"
      :aria-expanded="open"
      aria-label="القائمة العائمة للتواصل"
    >
      <AppIcon :name="open ? 'close' : 'sparkles'" :size="20" />
    </button>
  </div>
</template>
