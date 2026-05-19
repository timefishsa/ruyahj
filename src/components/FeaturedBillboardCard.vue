<script setup>
import { statusMeta } from '@/data/billboards'
import AppIcon from './ui/AppIcon.vue'

defineProps({ billboard: { type: Object, required: true } })
</script>

<template>
  <article class="w-44 shrink-0 bg-white rounded-2xl shadow-soft ring-1 ring-ink-100 overflow-hidden">
    <div class="relative">
      <img
        :src="billboard.image"
        :alt="billboard.title"
        class="h-28 w-full object-cover"
        loading="lazy"
        crossorigin="anonymous"
      />
      <span
        class="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full"
        :class="{
          'bg-royal-50 text-royal': billboard.status === 'available',
          'bg-rose-100 text-rose-600': billboard.status === 'booked',
          'bg-amber-100 text-amber-700': billboard.status === 'soon',
        }"
      >
        {{ statusMeta(billboard.status).label }}
      </span>
    </div>
    <div class="p-3">
      <h3 class="text-[13px] font-bold text-ink-900 leading-tight truncate">{{ billboard.title }}</h3>
      <p class="text-[11px] text-ink-500 mt-0.5 truncate">{{ billboard.city }} - {{ billboard.street }}</p>
      <p class="text-[11px] text-ink-500 mt-0.5">{{ billboard.size }}</p>
      <div class="mt-2 flex items-center justify-between">
        <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-700">
          <AppIcon name="star-fill" :size="12" class="text-gold" />
          {{ billboard.rating }}
        </span>
        <span class="text-[12px] font-extrabold text-royal">
          {{ billboard.price.toLocaleString('ar-EG') }}
          <span class="text-[10px] font-medium text-ink-500">ر.س</span>
        </span>
      </div>
    </div>
  </article>
</template>
