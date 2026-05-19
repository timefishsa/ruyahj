<script setup>
defineProps({
  size: { type: Number, default: 44 },
  withName: { type: Boolean, default: true },
})
</script>

<template>
  <div class="flex items-center gap-2">
    <!-- Stylized R monogram with subtle gold accents -->
    <div
      :style="{ width: size + 'px', height: size + 'px' }"
      class="relative grid place-items-center rounded-xl bg-gradient-to-br from-royal to-royal-600 shadow-soft"
    >
      <svg viewBox="0 0 32 32" class="text-gold" :width="size * 0.55" :height="size * 0.55" fill="none">
        <path
          d="M9 24V8h8.5a4.5 4.5 0 0 1 1.2 8.84L23 24h-3.6l-4-7H12v7H9zm3-9.6h5a2 2 0 0 0 0-4h-5v4z"
          fill="currentColor"
        />
      </svg>
      <span class="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-5 rounded-full bg-gold/70"></span>
    </div>
    <div v-if="withName" class="leading-tight">
      <div class="font-extrabold text-base text-ink-900">رؤيــة</div>
      <div class="text-[10px] text-ink-500">للتسويق والإعلان</div>
    </div>
  </div>
</template>
