<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWhatsApp } from '@/composables/useWhatsApp'
import AppIcon from './ui/AppIcon.vue'

const props = defineProps({
  ads: { type: Array, required: true },
  autoplayMs: { type: Number, default: 4500 },
  showDots: { type: Boolean, default: true },
})

const router = useRouter()
const { sendMessage } = useWhatsApp()

const visibleAds = computed(() =>
  [...props.ads].filter((a) => a.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0))
)
const index = ref(0)
const startX = ref(0)
const dx = ref(0)
const dragging = ref(false)
let timer

function next() {
  index.value = (index.value + 1) % visibleAds.value.length
}
function go(i) {
  index.value = i
}
function startAuto() {
  stopAuto()
  timer = setInterval(next, props.autoplayMs)
}
function stopAuto() {
  if (timer) clearInterval(timer)
}
onMounted(startAuto)
onBeforeUnmount(stopAuto)

function onTouchStart(e) {
  dragging.value = true
  startX.value = e.touches ? e.touches[0].clientX : e.clientX
  dx.value = 0
  stopAuto()
}
function onTouchMove(e) {
  if (!dragging.value) return
  const x = e.touches ? e.touches[0].clientX : e.clientX
  dx.value = x - startX.value
}
function onTouchEnd() {
  if (!dragging.value) return
  // RTL: swipe-left advances (negative dx in LTR coords)
  if (dx.value < -40) next()
  else if (dx.value > 40) index.value = (index.value - 1 + visibleAds.value.length) % visibleAds.value.length
  dragging.value = false
  dx.value = 0
  startAuto()
}

function handleCta(ad) {
  const l = ad.link
  if (!l) return
  if (l.type === 'whatsapp') sendMessage(`مرحبًا، أنا مهتم بـ ${ad.title}`, l.value)
  else if (l.type === 'call') window.open(`tel:${l.value}`, '_self')
  else if (l.type === 'external') window.open(l.value, '_blank', 'noopener,noreferrer')
  else if (l.type === 'internal') router.push(l.value)
}
</script>

<template>
  <div
    class="relative mx-5 select-none"
    @touchstart.passive="onTouchStart"
    @touchmove.passive="onTouchMove"
    @touchend="onTouchEnd"
    @mousedown="onTouchStart"
    @mousemove="onTouchMove"
    @mouseup="onTouchEnd"
    @mouseleave="onTouchEnd"
  >
    <div class="relative overflow-hidden rounded-3xl shadow-card">
      <transition name="fade" mode="out-in">
        <div :key="visibleAds[index].id" class="relative">
          <div class="relative h-44 bg-royal-gradient overflow-hidden">
            <img
              v-if="visibleAds[index].media?.type === 'image'"
              :src="visibleAds[index].media.src"
              :alt="visibleAds[index].title"
              class="absolute inset-0 w-full h-full object-cover opacity-30"
              loading="lazy"
              crossorigin="anonymous"
            />
            <video
              v-else-if="visibleAds[index].media?.type === 'video'"
              :src="visibleAds[index].media.src"
              autoplay
              muted
              loop
              playsinline
              class="absolute inset-0 w-full h-full object-cover opacity-30"
            ></video>
            <div class="absolute inset-0 bg-gradient-to-l from-royal/60 via-royal/40 to-transparent"></div>

            <div class="relative h-full p-5 flex flex-col justify-between text-white">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-semibold bg-white/15 backdrop-blur px-2.5 py-1 rounded-full ring-1 ring-white/20">
                  {{ visibleAds[index].tag }}
                </span>
                <span class="text-[10px] font-medium opacity-80">#{{ visibleAds[index].code }}</span>
              </div>
              <div>
                <h3 class="text-xl font-extrabold text-gold-light leading-snug">
                  {{ visibleAds[index].title }}
                </h3>
                <p class="text-[13px] mt-1 text-white/90">{{ visibleAds[index].subtitle }}</p>
                <button
                  @click="handleCta(visibleAds[index])"
                  class="tap mt-3 inline-flex items-center gap-1.5 bg-gold text-royal-700 font-bold text-[12px] px-3.5 py-2 rounded-full shadow-soft"
                >
                  {{ visibleAds[index].cta }}
                  <AppIcon name="chevron-left" :size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <div v-if="showDots" class="mt-3 flex justify-center gap-1.5">
      <button
        v-for="(ad, i) in visibleAds"
        :key="ad.id"
        @click="go(i)"
        :aria-label="`الإعلان ${i + 1}`"
        class="h-1.5 rounded-full transition-all"
        :class="i === index ? 'w-6 bg-royal' : 'w-1.5 bg-ink-200'"
      />
    </div>
  </div>
</template>
