<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from './ui/AppIcon.vue'

const route = useRoute()
const router = useRouter()

const items = [
  { name: 'billboards', label: 'اللوحات', icon: 'billboard' },
  { name: 'designs', label: 'التصاميم', icon: 'design' },
  { name: 'home', label: 'الرئيسية', icon: 'home', center: true },
  { name: 'marketing', label: 'الترويج', icon: 'megaphone' },
  { name: 'about', label: 'من نحن', icon: 'team' },
]

const activeName = computed(() => route.name)

function go(name) {
  if (route.name !== name) router.push({ name })
}
</script>

<template>
  <nav
    class="fixed bottom-0 inset-x-0 z-40 pb-[max(env(safe-area-inset-bottom),12px)] px-4"
    aria-label="التنقل السفلي"
  >
    <div
      class="mx-auto max-w-md glass rounded-3xl shadow-nav ring-1 ring-ink-100/70 px-2 py-2"
    >
      <ul class="grid grid-cols-5 items-end">
        <li v-for="item in items" :key="item.name" class="relative">
          <button
            v-if="!item.center"
            @click="go(item.name)"
            class="tap flex flex-col items-center justify-center gap-1 w-full py-2 rounded-2xl"
            :aria-current="activeName === item.name ? 'page' : undefined"
          >
            <AppIcon
              :name="item.icon"
              :size="22"
              :class="activeName === item.name ? 'text-royal' : 'text-ink-400'"
            />
            <span
              class="text-[11px] font-medium"
              :class="activeName === item.name ? 'text-royal' : 'text-ink-500'"
            >{{ item.label }}</span>
          </button>

          <!-- Centered floating Home button -->
          <button
            v-else
            @click="go(item.name)"
            class="tap absolute left-1/2 -translate-x-1/2 -top-7 flex flex-col items-center"
            aria-label="الرئيسية"
          >
            <span
              class="grid place-items-center w-14 h-14 rounded-full bg-gradient-to-br from-royal to-royal-600 text-white shadow-float ring-4 ring-white"
            >
              <AppIcon name="home" :size="24" />
            </span>
            <span class="mt-1 text-[11px] font-semibold text-royal">{{ item.label }}</span>
          </button>
        </li>
      </ul>
    </div>
  </nav>
</template>
