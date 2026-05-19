<script setup>
import { ref, computed, watch } from 'vue'
import { useWhatsApp } from '@/composables/useWhatsApp'
import { useToast } from '@/composables/useToast'
import AppIcon from './ui/AppIcon.vue'

const props = defineProps({
  open: Boolean,
  billboard: { type: Object, default: null },
})
const emit = defineEmits(['close'])

const { sendBooking } = useWhatsApp()
const { push } = useToast()

const startDate = ref('')
const endDate = ref('')
const duration = ref(15) // seconds: 10/15/30
const dailyMinutes = ref(5) // daily display minutes

const days = computed(() => {
  if (!startDate.value || !endDate.value) return 1
  const s = new Date(startDate.value)
  const e = new Date(endDate.value)
  const diff = Math.max(1, Math.round((e - s) / 86400000) + 1)
  return diff
})

const isLED = computed(() => !!props.billboard?.isLED)

// Pricing:
// - Standard: pricePerDay * days
// - LED/Video: (basePerDay) * (duration/15 multiplier) * (dailyMinutes/5 multiplier) * days
const total = computed(() => {
  if (!props.billboard) return 0
  if (!isLED.value) return props.billboard.price * days.value
  const durMult = duration.value / 15
  const minMult = dailyMinutes.value / 5
  return Math.round(props.billboard.price * durMult * minMult * days.value)
})

const remainingDailySpots = computed(() => {
  // Assume 12h operation = 720 min. Remaining = 720 - dailyMinutes
  return Math.max(0, 720 - dailyMinutes.value)
})

watch(
  () => props.open,
  (v) => {
    if (v) {
      const today = new Date()
      const tomorrow = new Date(Date.now() + 86400000)
      startDate.value = today.toISOString().slice(0, 10)
      endDate.value = tomorrow.toISOString().slice(0, 10)
      duration.value = 15
      dailyMinutes.value = 5
    }
  }
)

function confirm() {
  sendBooking({
    billboard: props.billboard,
    mode: isLED.value ? 'led' : 'standard',
    days: days.value,
    startDate: startDate.value,
    endDate: endDate.value,
    duration: duration.value,
    dailyMinutes: dailyMinutes.value,
    total: total.value,
  })
  push('تم إرسال طلب الحجز عبر واتساب')
  emit('close')
}
</script>

<template>
  <teleport to="body">
    <transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[60] bg-ink-900/40 backdrop-blur-[2px]"
        @click="emit('close')"
      ></div>
    </transition>
    <transition name="sheet">
      <section
        v-if="open && billboard"
        class="fixed inset-x-0 bottom-0 z-[70] bg-white rounded-t-3xl shadow-[0_-20px_60px_-20px_rgba(15,23,42,0.25)] max-h-[88vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        <div class="sticky top-0 bg-white/95 backdrop-blur pt-2 pb-3 px-5 rounded-t-3xl">
          <div class="mx-auto w-10 h-1 rounded-full bg-ink-200 mb-3"></div>
          <div class="flex items-center justify-between">
            <h2 class="text-[16px] font-extrabold text-ink-900">حجز اللوحة</h2>
            <button
              class="tap w-9 h-9 grid place-items-center rounded-full bg-ink-100"
              @click="emit('close')"
              aria-label="إغلاق"
            >
              <AppIcon name="close" :size="18" />
            </button>
          </div>
        </div>

        <div class="px-5 pb-6 space-y-5">
          <!-- Billboard summary -->
          <div class="flex gap-3 p-3 bg-bg rounded-2xl">
            <img
              :src="billboard.image"
              :alt="billboard.title"
              class="w-20 h-20 rounded-xl object-cover"
              crossorigin="anonymous"
            />
            <div class="flex-1 min-w-0">
              <h3 class="text-[14px] font-bold text-ink-900 truncate">{{ billboard.title }}</h3>
              <p class="text-[11px] text-ink-500 mt-0.5">{{ billboard.city }} - {{ billboard.street }}</p>
              <div class="flex items-center gap-2 mt-1">
                <span class="text-[11px] text-ink-700 font-semibold">{{ billboard.size }}</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-ink-700 ring-1 ring-ink-100">
                  {{ billboard.type }}
                </span>
                <span class="text-[10px] font-semibold text-ink-500">#{{ billboard.code }}</span>
              </div>
            </div>
          </div>

          <!-- Dates -->
          <div>
            <h4 class="text-[13px] font-bold text-ink-900 mb-2">اختر الفترة</h4>
            <div class="grid grid-cols-2 gap-3">
              <label class="block">
                <span class="text-[11px] text-ink-500">من تاريخ</span>
                <input
                  v-model="startDate"
                  type="date"
                  class="mt-1 w-full bg-bg rounded-xl px-3 py-2.5 text-[13px] font-semibold text-ink-900 outline-none ring-1 ring-ink-100 focus:ring-royal"
                />
              </label>
              <label class="block">
                <span class="text-[11px] text-ink-500">إلى تاريخ</span>
                <input
                  v-model="endDate"
                  type="date"
                  class="mt-1 w-full bg-bg rounded-xl px-3 py-2.5 text-[13px] font-semibold text-ink-900 outline-none ring-1 ring-ink-100 focus:ring-royal"
                />
              </label>
            </div>
            <p class="mt-2 text-[12px] text-ink-700">
              عدد الأيام:
              <span class="font-bold text-royal">{{ days }} يوم</span>
            </p>
          </div>

          <!-- LED-only options -->
          <div v-if="isLED" class="space-y-4">
            <div>
              <h4 class="text-[13px] font-bold text-ink-900 mb-2">مدة الفيديو</h4>
              <div class="grid grid-cols-3 gap-2">
                <button
                  v-for="d in [10, 15, 30]"
                  :key="d"
                  @click="duration = d"
                  class="tap py-2.5 rounded-xl text-[12px] font-bold ring-1"
                  :class="duration === d ? 'bg-royal text-white ring-royal shadow-soft' : 'bg-white text-ink-700 ring-ink-100'"
                >
                  {{ d }} ثانية
                </button>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <h4 class="text-[13px] font-bold text-ink-900">دقائق العرض اليومية</h4>
                <span class="text-[12px] font-bold text-royal">{{ dailyMinutes }} دقيقة</span>
              </div>
              <div class="flex items-center gap-3 bg-bg rounded-xl p-2">
                <button
                  class="tap w-9 h-9 grid place-items-center rounded-lg bg-white shadow-soft text-royal"
                  @click="dailyMinutes = Math.max(1, dailyMinutes - 1)"
                  aria-label="تقليل"
                >
                  <AppIcon name="minus" :size="16" />
                </button>
                <input
                  type="range"
                  min="1"
                  max="60"
                  v-model.number="dailyMinutes"
                  class="range-royal flex-1"
                />
                <button
                  class="tap w-9 h-9 grid place-items-center rounded-lg bg-white shadow-soft text-royal"
                  @click="dailyMinutes = Math.min(60, dailyMinutes + 1)"
                  aria-label="زيادة"
                >
                  <AppIcon name="plus" :size="16" />
                </button>
              </div>
              <p class="mt-2 text-[11px] text-ink-500">
                المتبقي اليومي:
                <span class="font-bold text-ink-700">{{ remainingDailySpots }} دقيقة</span>
              </p>
            </div>
          </div>

          <!-- Total -->
          <div class="flex items-center justify-between bg-royal/[0.04] ring-1 ring-royal/10 rounded-2xl p-4">
            <div>
              <p class="text-[12px] text-ink-500">الإجمالي المتوقع</p>
              <p class="text-2xl font-extrabold text-royal mt-0.5">
                {{ total.toLocaleString('ar-EG') }}
                <span class="text-sm font-bold text-ink-500">ر.س</span>
              </p>
            </div>
            <div class="text-end">
              <p class="text-[11px] text-ink-500">عبر</p>
              <span class="inline-flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-600">
                <AppIcon name="whatsapp" :size="14" />
                واتساب
              </span>
            </div>
          </div>

          <button
            @click="confirm"
            class="tap w-full py-3.5 rounded-2xl text-white text-[14px] font-extrabold bg-gradient-to-l from-royal to-royal-600 shadow-float"
          >
            تأكيد الحجز عبر واتساب
          </button>
        </div>
      </section>
    </transition>
  </teleport>
</template>
