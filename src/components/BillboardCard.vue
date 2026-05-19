<script setup>
import { ref } from 'vue'
import { statusMeta } from '@/data/billboards'
import { useToast } from '@/composables/useToast'
import AppIcon from './ui/AppIcon.vue'

defineProps({ billboard: { type: Object, required: true } })
const emit = defineEmits(['book'])

const fav = ref(false)
const { push } = useToast()

async function copyCode(code) {
  try {
    await navigator.clipboard.writeText(code)
    push('تم نسخ الكود بنجاح')
  } catch {
    push('تعذّر النسخ')
  }
}
</script>

<template>
  <article class="bg-white rounded-2xl shadow-soft ring-1 ring-ink-100 overflow-hidden">
    <div class="flex gap-3 p-3">
      <div class="relative w-28 h-28 rounded-xl overflow-hidden shrink-0">
        <img
          :src="billboard.image"
          :alt="billboard.title"
          class="w-full h-full object-cover"
          loading="lazy"
          crossorigin="anonymous"
        />
        <span
          class="absolute top-1.5 right-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full"
          :class="{
            'bg-royal-50 text-royal': billboard.status === 'available',
            'bg-rose-100 text-rose-600': billboard.status === 'booked',
            'bg-amber-100 text-amber-700': billboard.status === 'soon',
            'bg-ink-100 text-ink-700': billboard.status === 'maintenance',
          }"
        >
          {{ statusMeta(billboard.status).label }}
        </span>
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-[14px] font-extrabold text-ink-900 leading-tight truncate flex items-center gap-1.5">
            <AppIcon name="bookmark" :size="14" class="text-royal" />
            {{ billboard.title }}
          </h3>
          <button
            class="tap w-7 h-7 grid place-items-center rounded-full bg-white ring-1 ring-ink-100 shadow-soft"
            @click="fav = !fav"
            :aria-pressed="fav"
            aria-label="مفضلة"
          >
            <AppIcon
              :name="fav ? 'star-fill' : 'heart'"
              :size="14"
              :class="fav ? 'text-gold' : 'text-ink-400'"
            />
          </button>
        </div>

        <p class="text-[11px] text-ink-500 mt-0.5 truncate">{{ billboard.city }} - {{ billboard.street }}</p>

        <div class="mt-1.5 flex items-center gap-2">
          <span class="text-[11px] text-ink-700 font-semibold">{{ billboard.size }}</span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-ink-100 text-ink-700">{{ billboard.type }}</span>
        </div>

        <div class="mt-2 flex items-center justify-between">
          <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-700">
            <AppIcon name="star-fill" :size="12" class="text-gold" /> {{ billboard.rating }}
          </span>
          <span class="text-[13px] font-extrabold text-royal">
            {{ billboard.price.toLocaleString('ar-EG') }}
            <span class="text-[10px] font-medium text-ink-500">ر.س</span>
          </span>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between border-t border-ink-100 px-3 py-2">
      <button
        @click="copyCode(billboard.code)"
        class="tap inline-flex items-center gap-1 text-[11px] font-bold text-ink-700"
      >
        <AppIcon name="copy" :size="13" />
        <span>#{{ billboard.code }}</span>
      </button>
      <div class="flex items-center gap-2">
        <button class="tap text-[11px] font-semibold text-ink-700 px-2.5 py-1.5 rounded-full bg-ink-100">
          التفاصيل
        </button>
        <button
          :disabled="billboard.status !== 'available'"
          @click="emit('book', billboard)"
          class="tap text-[11px] font-bold text-white px-3 py-1.5 rounded-full bg-gradient-to-l from-royal to-royal-600 shadow-soft disabled:opacity-50 disabled:cursor-not-allowed"
        >
          احجز الآن
        </button>
      </div>
    </div>
  </article>
</template>
