<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import StatusBar from '@/components/StatusBar.vue'
import PageHeader from '@/components/PageHeader.vue'
import FilterChips from '@/components/FilterChips.vue'
import BillboardCard from '@/components/BillboardCard.vue'
import BookingSheet from '@/components/BookingSheet.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { billboards, boardTypes } from '@/data/billboards'

const router = useRouter()
const query = ref('')
const typeFilter = ref('الكل')

const filtered = computed(() =>
  billboards
    .filter((b) => b.visible)
    .filter((b) => (typeFilter.value === 'الكل' ? true : b.type === typeFilter.value))
    .filter((b) =>
      !query.value
        ? true
        : `${b.title} ${b.city} ${b.street} ${b.code}`.toLowerCase().includes(query.value.toLowerCase())
    )
)

const sheetOpen = ref(false)
const selected = ref(null)
function openBooking(b) { selected.value = b; sheetOpen.value = true }
</script>

<template>
  <div class="min-h-screen">
    <StatusBar />
    <PageHeader title="اللوحات الإعلانية" />

    <!-- Sticky search + filter -->
    <div class="sticky top-0 z-20 bg-bg/95 backdrop-blur px-5 pb-3">
      <div class="flex items-center gap-2">
        <button
          @click="router.push('/filter')"
          class="tap w-12 h-12 grid place-items-center rounded-2xl bg-white shadow-soft ring-1 ring-ink-100 text-royal"
          aria-label="الفلترة"
        >
          <AppIcon name="sliders" :size="20" />
        </button>
        <label class="flex-1 flex items-center gap-2 bg-white rounded-2xl px-3.5 py-3 shadow-soft ring-1 ring-ink-100">
          <AppIcon name="search" :size="18" class="text-ink-400" />
          <input
            v-model="query"
            type="text"
            placeholder="ابحث عن لوحة إعلانية أو موقع..."
            class="flex-1 bg-transparent outline-none text-[13px] text-ink-900 placeholder:text-ink-400"
          />
        </label>
      </div>

      <div class="mt-3">
        <FilterChips :options="boardTypes" v-model="typeFilter" />
      </div>
    </div>

    <!-- Results -->
    <main class="px-5 mt-3 space-y-3">
      <BillboardCard
        v-for="b in filtered"
        :key="b.id"
        :billboard="b"
        @book="openBooking"
      />
      <p v-if="!filtered.length" class="text-center text-ink-500 text-[13px] py-10">
        لا توجد لوحات مطابقة للبحث
      </p>
    </main>

    <!-- Floating filter FAB -->
    <button
      @click="router.push('/filter')"
      class="fixed bottom-28 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2 bg-royal text-white px-5 py-3 rounded-full shadow-float font-bold text-[13px]"
    >
      <AppIcon name="sliders" :size="16" />
      فرز
    </button>

    <BookingSheet :open="sheetOpen" :billboard="selected" @close="sheetOpen = false" />
  </div>
</template>
