<script setup>
defineProps({
  platform: { type: String, required: true },
  size: { type: Number, default: 44 },
})
</script>

<template>
  <div
    :style="{ width: size + 'px', height: size + 'px' }"
    class="grid place-items-center rounded-2xl shrink-0 shadow-soft"
    :class="{
      'bg-[#1877F2] text-white': platform === 'facebook',
      'bg-black text-white': platform === 'tiktok',
      'bg-[#FFFC00] text-black': platform === 'snapchat',
      'bg-gradient-to-br from-[#FEDA75] via-[#FA7E1E] to-[#D62976] text-white': platform === 'instagram',
      'bg-white text-[#4285F4] ring-1 ring-ink-200': platform === 'maps',
    }"
  >
    <!-- Facebook -->
    <svg v-if="platform === 'facebook'" viewBox="0 0 24 24" :width="size * 0.55" :height="size * 0.55" fill="currentColor">
      <path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5h1.7V4.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3.1h2.7V22h3.1z" />
    </svg>
    <!-- TikTok -->
    <svg v-else-if="platform === 'tiktok'" viewBox="0 0 24 24" :width="size * 0.55" :height="size * 0.55" fill="currentColor">
      <path d="M16.5 3a5.5 5.5 0 0 0 4.5 5v3a8.5 8.5 0 0 1-4.5-1.3v6.3a6.5 6.5 0 1 1-6.5-6.5c.34 0 .67.03 1 .08V13a3.5 3.5 0 1 0 2.5 3.36V3h3z" />
    </svg>
    <!-- Snapchat -->
    <svg v-else-if="platform === 'snapchat'" viewBox="0 0 24 24" :width="size * 0.55" :height="size * 0.55" fill="currentColor">
      <path d="M12 2c3.3 0 5.5 2.3 5.5 5.6 0 2.5-.3 3.7-.2 4 .1.3.4.4.9.5 1 .2 1.6.5 1.6 1 0 .8-1.6 1.2-2.2 1.4-.1 0-.2.2-.2.3 0 .2.6 1.3 1.8 1.7.7.2 1.4.2 1.5.6.1.5-.7.9-2 1.2-.1 0-.2.2-.3.5-.1.4-.2.9-.7.9-.4 0-.8-.2-1.5-.2-1.4 0-1.7.4-3.2 1.4-.7.5-1.6.8-2.6.8h-.2c-1 0-1.9-.3-2.6-.8-1.5-1-1.8-1.4-3.2-1.4-.7 0-1.1.2-1.5.2-.5 0-.6-.5-.7-.9-.1-.3-.2-.5-.3-.5-1.3-.3-2.1-.7-2-1.2.1-.4.8-.4 1.5-.6 1.2-.4 1.8-1.5 1.8-1.7 0-.1-.1-.3-.2-.3-.6-.2-2.2-.6-2.2-1.4 0-.5.6-.8 1.6-1 .5-.1.8-.2.9-.5.1-.3-.2-1.5-.2-4C6.5 4.4 8.7 2 12 2z" />
    </svg>
    <!-- Instagram -->
    <svg v-else-if="platform === 'instagram'" viewBox="0 0 24 24" :width="size * 0.55" :height="size * 0.55" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
    <!-- Google Maps -->
    <svg v-else-if="platform === 'maps'" viewBox="0 0 24 24" :width="size * 0.55" :height="size * 0.55" fill="currentColor">
      <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
    </svg>
  </div>
</template>
