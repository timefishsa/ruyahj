<script setup>
import { ref, computed } from 'vue'
import StatusBar from '@/components/StatusBar.vue'
import PageHeader from '@/components/PageHeader.vue'
import FilterChips from '@/components/FilterChips.vue'
import PlatformIcon from '@/components/PlatformIcon.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { marketingServices, marketingCategories } from '@/data/services'
import { useToast } from '@/composables/useToast'
import { useWhatsApp } from '@/composables/useWhatsApp'

const query = ref('')
const category = ref('الكل')
const { push } = useToast()
const { sendMessage } = useWhatsApp()

const map = {
  facebook: 'فيسبوك', tiktok: 'تيك توك', snapchat: 'سناب شات', instagram: 'انستقرام', maps: 'جوجل ماب',
}

const filtered = computed(() =>
  marketingServices
    .filter((m) => (category.value === 'الكل' ? true : map[m.platform] === category.value))
    .filter((m) => (query.value ? m.title.includes(query.value) : true))
)

async function copyCode(code) {
  try { await navigator.clipboard.writeText(code); push('تم نسخ الكود') } catch {}
}

function book(item) {
  sendMessage(`مرحبًا، أرغب بطلب خدمة: ${item.title}\nالكود: #${item.code}\nالسعر يبدأ من: ${item.fromPrice} ر.س`)
}
</script>

<template>
  <div class="min-h-screen">
    <StatusBar />
    <PageHeader title="الترويج والإعلانات" />

    <div class="px-5 space-y-3">
      <label class="flex items-center gap-2 bg-white rounded-2xl px-3.5 py-3 shadow-soft ring-1 ring-ink-100">
        <AppIcon name="search" :size="18" class="text-ink-400" />
        <input
          v-model="query"
          type="text"
          placeholder="ابحث عن خدمة ترويج..."
          class="flex-1 bg-transparent outline-none text-[13px] placeholder:text-ink-400"
        />
      </label>
      <FilterChips :options="marketingCategories" v-model="category" />
    </div>

    <main class="px-5 mt-4 space-y-3">
      <article
        v-for="m in filtered"
        :key="m.id"
        class="bg-white rounded-2xl shadow-soft ring-1 ring-ink-100 p-3 flex items-center gap-3"
      >
        <PlatformIcon :platform="m.platform" :size="52" />
        <div class="flex-1 min-w-0">
          <h3 class="text-[14px] font-extrabold text-ink-900 truncate">{{ m.title }}</h3>
          <p class="text-[11px] text-ink-500 mt-0.5 line-clamp-2">{{ m.subtitle }}</p>
          <div class="mt-1.5 flex items-center justify-between">
            <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-700">
              <AppIcon name="star-fill" :size="11" class="text-gold" /> {{ m.rating }}
            </span>
            <span class="text-[12px] font-extrabold text-royal">
              من {{ m.fromPrice }} <span class="text-[10px] text-ink-500 font-medium">ر.س</span>
            </span>
          </div>
        </div>
        <div class="flex flex-col gap-1.5">
          <button
            @click="book(m)"
            class="tap text-[11px] font-bold text-white bg-royal px-3 py-1.5 rounded-full shadow-soft"
          >اطلب</button>
          <button
            @click="copyCode(m.code)"
            class="tap inline-flex items-center justify-center gap-1 text-[10px] font-bold text-ink-700 px-2 py-1 rounded-full bg-ink-100"
            aria-label="نسخ الكود"
          >
            <AppIcon name="copy" :size="10" /> #{{ m.code }}
          </button>
        </div>
      </article>
    </main>

    <div class="h-6"></div>
  </div>
</template>
