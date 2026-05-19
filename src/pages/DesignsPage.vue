<script setup>
import { ref, computed } from 'vue'
import StatusBar from '@/components/StatusBar.vue'
import PageHeader from '@/components/PageHeader.vue'
import FilterChips from '@/components/FilterChips.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { designs, designCategories } from '@/data/services'
import { useToast } from '@/composables/useToast'

const query = ref('')
const category = ref('الكل')
const { push } = useToast()

const filtered = computed(() =>
  designs
    .filter((d) => (category.value === 'الكل' ? true : d.category === category.value))
    .filter((d) => (query.value ? d.title.includes(query.value) : true))
)

async function copyCode(code) {
  try { await navigator.clipboard.writeText(code); push('تم نسخ الكود') } catch {}
}
</script>

<template>
  <div class="min-h-screen">
    <StatusBar />
    <PageHeader title="التصاميم والإبداع" />

    <div class="px-5 space-y-3">
      <label class="flex items-center gap-2 bg-white rounded-2xl px-3.5 py-3 shadow-soft ring-1 ring-ink-100">
        <AppIcon name="search" :size="18" class="text-ink-400" />
        <input
          v-model="query"
          type="text"
          placeholder="ابحث عن تصميم أو خدمة..."
          class="flex-1 bg-transparent outline-none text-[13px] placeholder:text-ink-400"
        />
      </label>
      <FilterChips :options="designCategories" v-model="category" />
    </div>

    <main class="px-5 mt-4 grid grid-cols-2 gap-3">
      <article
        v-for="d in filtered"
        :key="d.id"
        class="bg-white rounded-2xl shadow-soft ring-1 ring-ink-100 overflow-hidden"
      >
        <div class="relative h-32">
          <img
            :src="d.image"
            :alt="d.title"
            class="h-full w-full object-cover"
            loading="lazy"
            crossorigin="anonymous"
          />
          <div v-if="d.isVideo" class="absolute inset-0 grid place-items-center bg-black/25">
            <span class="w-10 h-10 grid place-items-center rounded-full bg-white/95 text-royal shadow-soft">
              <AppIcon name="play" :size="16" />
            </span>
          </div>
          <button
            @click="copyCode(d.code)"
            class="tap absolute bottom-2 right-2 inline-flex items-center gap-1 text-[10px] font-bold bg-white/95 backdrop-blur text-ink-700 px-2 py-1 rounded-full shadow-soft"
            aria-label="نسخ الكود"
          >
            <AppIcon name="copy" :size="11" /> #{{ d.code }}
          </button>
        </div>
        <div class="p-3">
          <h3 class="text-[13px] font-bold text-ink-900 leading-tight truncate">{{ d.title }}</h3>
          <div class="flex items-center justify-between mt-2">
            <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-700">
              <AppIcon name="star-fill" :size="11" class="text-gold" /> {{ d.rating }}
            </span>
            <span class="text-[12px] font-extrabold text-royal">
              من {{ d.fromPrice }}
              <span class="text-[10px] text-ink-500 font-medium">ر.س</span>
            </span>
          </div>
        </div>
      </article>
    </main>

    <div class="h-6"></div>
  </div>
</template>
