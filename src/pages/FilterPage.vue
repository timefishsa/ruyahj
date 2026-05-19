<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import StatusBar from '@/components/StatusBar.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { cities, boardTypes, availabilities, sizes, priceTiers } from '@/data/billboards'

const router = useRouter()

const city = ref('صنعاء')
const street = ref('')
const type = ref('الكل')
const status = ref('available')
const showBooked = ref(false)
const size = ref('الكل')
const tier = ref('')
const priceMin = ref(0)
const priceMax = ref(50000)

function reset() {
  city.value = 'صنعاء'
  street.value = ''
  type.value = 'الكل'
  status.value = 'available'
  showBooked.value = false
  size.value = 'الكل'
  tier.value = ''
  priceMin.value = 0
  priceMax.value = 50000
}

function apply() {
  router.push({ name: 'billboards' })
}
</script>

<template>
  <div class="min-h-screen bg-bg pb-32">
    <StatusBar />
    <header class="flex items-center justify-between px-5 pt-2 pb-3">
      <button
        class="tap w-10 h-10 rounded-full bg-white shadow-soft grid place-items-center text-ink-700 ring-1 ring-ink-100"
        @click="router.back()"
        aria-label="إغلاق"
      >
        <AppIcon name="close" :size="18" />
      </button>
      <h1 class="text-[17px] font-extrabold text-ink-900">الفرز والفلترة</h1>
      <button class="tap text-[12px] font-bold text-royal" @click="reset">إعادة تعيين</button>
    </header>

    <main class="px-5 space-y-5">
      <!-- City -->
      <section>
        <h2 class="flex items-center gap-1.5 text-[13px] font-bold text-ink-900 mb-2">
          <AppIcon name="map-pin" :size="16" class="text-royal" /> المحافظة
        </h2>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="c in cities"
            :key="c"
            @click="city = c"
            class="tap px-4 py-2 rounded-full text-[12px] font-bold ring-1"
            :class="city === c ? 'bg-royal text-white ring-royal shadow-soft' : 'bg-white text-ink-700 ring-ink-100'"
          >{{ c }}</button>
        </div>
      </section>

      <!-- Street search -->
      <section>
        <h2 class="flex items-center gap-1.5 text-[13px] font-bold text-ink-900 mb-2">
          <AppIcon name="search" :size="16" class="text-royal" /> الشارع
        </h2>
        <label class="flex items-center gap-2 bg-white rounded-2xl px-3.5 py-3 shadow-soft ring-1 ring-ink-100">
          <AppIcon name="search" :size="16" class="text-ink-400" />
          <input
            v-model="street"
            type="text"
            placeholder="ابحث عن الشارع أو الموقع..."
            class="flex-1 bg-transparent outline-none text-[13px]"
          />
        </label>
      </section>

      <!-- Type -->
      <section>
        <h2 class="flex items-center gap-1.5 text-[13px] font-bold text-ink-900 mb-2">
          <AppIcon name="billboard" :size="16" class="text-royal" /> نوع اللوحة
        </h2>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="t in boardTypes"
            :key="t"
            @click="type = t"
            class="tap px-4 py-2 rounded-full text-[12px] font-bold ring-1"
            :class="type === t ? 'bg-royal text-white ring-royal shadow-soft' : 'bg-white text-ink-700 ring-ink-100'"
          >{{ t }}</button>
        </div>
      </section>

      <!-- Availability -->
      <section>
        <h2 class="flex items-center gap-1.5 text-[13px] font-bold text-ink-900 mb-2">
          <AppIcon name="check" :size="16" class="text-royal" /> الحالة
        </h2>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="a in availabilities"
            :key="a.value"
            @click="status = a.value"
            class="tap px-4 py-2 rounded-full text-[12px] font-bold ring-1"
            :class="
              status === a.value
                ? 'bg-royal text-white ring-royal shadow-soft'
                : a.value === 'booked'
                ? 'bg-rose-50 text-rose-600 ring-rose-100'
                : a.value === 'soon'
                ? 'bg-amber-50 text-amber-700 ring-amber-100'
                : 'bg-white text-ink-700 ring-ink-100'
            "
          >{{ a.label }}</button>
        </div>

        <label class="mt-3 flex items-center justify-between">
          <span class="text-[13px] text-ink-700">إظهار المحجوزة</span>
          <button
            @click="showBooked = !showBooked"
            class="tap relative w-12 h-7 rounded-full transition-colors"
            :class="showBooked ? 'bg-royal' : 'bg-ink-200'"
            role="switch"
            :aria-checked="showBooked"
          >
            <span
              class="absolute top-1 w-5 h-5 rounded-full bg-white shadow-soft transition-all"
              :class="showBooked ? 'right-1' : 'right-6'"
            ></span>
          </button>
        </label>
      </section>

      <!-- Sizes -->
      <section>
        <h2 class="flex items-center gap-1.5 text-[13px] font-bold text-ink-900 mb-2">
          <AppIcon name="sparkles" :size="16" class="text-royal" /> المقاسات
        </h2>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="s in sizes"
            :key="s"
            @click="size = s"
            class="tap px-4 py-2 rounded-full text-[12px] font-bold ring-1"
            :class="size === s ? 'bg-royal-50 text-royal ring-royal' : 'bg-white text-ink-700 ring-ink-100'"
          >{{ s }}</button>
        </div>
      </section>

      <!-- Price -->
      <section>
        <h2 class="flex items-center gap-1.5 text-[13px] font-bold text-ink-900 mb-2">
          <AppIcon name="sparkles" :size="16" class="text-royal" /> السعر
        </h2>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="p in priceTiers"
            :key="p.value"
            @click="tier = p.value"
            class="tap px-4 py-2 rounded-full text-[12px] font-bold ring-1"
            :class="tier === p.value ? 'bg-royal text-white ring-royal shadow-soft' : 'bg-white text-ink-700 ring-ink-100'"
          >{{ p.label }}</button>
        </div>

        <div class="mt-4 px-1">
          <input
            type="range"
            min="0"
            max="50000"
            step="500"
            v-model.number="priceMax"
            class="range-royal w-full"
          />
          <div class="mt-3 grid grid-cols-2 gap-3">
            <div class="bg-white rounded-xl px-3 py-2 ring-1 ring-ink-100">
              <p class="text-[10px] text-ink-500">من</p>
              <p class="text-[13px] font-extrabold text-royal">{{ priceMin.toLocaleString('ar-EG') }} <span class="text-[10px] text-ink-500">ر.س</span></p>
            </div>
            <div class="bg-white rounded-xl px-3 py-2 ring-1 ring-ink-100">
              <p class="text-[10px] text-ink-500">إلى</p>
              <p class="text-[13px] font-extrabold text-royal">{{ priceMax.toLocaleString('ar-EG') }} <span class="text-[10px] text-ink-500">ر.س</span></p>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Bottom CTA -->
    <div class="fixed bottom-0 inset-x-0 p-4 bg-gradient-to-t from-bg via-bg to-transparent">
      <button
        @click="apply"
        class="tap w-full py-3.5 rounded-2xl bg-gradient-to-l from-royal to-royal-600 text-white text-[14px] font-extrabold shadow-float"
      >
        عرض النتائج
      </button>
    </div>
  </div>
</template>
