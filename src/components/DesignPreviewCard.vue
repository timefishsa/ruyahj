<script setup>
import AppIcon from './ui/AppIcon.vue'
defineProps({ design: { type: Object, required: true } })
</script>

<template>
  <article class="w-40 shrink-0 bg-white rounded-2xl shadow-soft ring-1 ring-ink-100 overflow-hidden">
    <div class="relative h-28">
      <img
        :src="design.image"
        :alt="design.title"
        class="h-full w-full object-cover"
        loading="lazy"
        crossorigin="anonymous"
      />
      <div v-if="design.isVideo" class="absolute inset-0 grid place-items-center bg-black/20">
        <span class="w-9 h-9 grid place-items-center rounded-full bg-white/95 text-royal shadow-soft">
          <AppIcon name="play" :size="16" />
        </span>
      </div>
    </div>
    <div class="p-3">
      <h3 class="text-[12px] font-bold text-ink-900 leading-tight truncate">{{ design.title }}</h3>
      <p class="text-[11px] text-royal font-semibold mt-1">من {{ design.fromPrice }} ر.س</p>
    </div>
  </article>
</template>
