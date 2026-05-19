<script setup>
import StatusBar from '@/components/StatusBar.vue'
import PageHeader from '@/components/PageHeader.vue'
import BrandMark from '@/components/BrandMark.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { company } from '@/data/services'
</script>

<template>
  <div class="min-h-screen">
    <StatusBar />
    <PageHeader title="من نحن" />

    <!-- Hero -->
    <section class="mx-5 relative overflow-hidden rounded-3xl shadow-card">
      <div class="relative h-52">
        <img
          src="https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1000&q=80"
          alt="مدينة بالليل"
          class="absolute inset-0 w-full h-full object-cover"
          crossorigin="anonymous"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-royal-700/80 via-royal/40 to-transparent"></div>
        <div class="relative h-full flex flex-col items-center justify-center text-center text-white">
          <BrandMark :size="64" :with-name="false" />
          <h2 class="mt-2 text-2xl font-extrabold text-gold-light">رؤية</h2>
          <p class="text-[12px] opacity-90 mt-0.5">للتسويق والإعلان</p>
        </div>
      </div>
    </section>

    <!-- Intro -->
    <section class="px-5 mt-5">
      <h3 class="text-[15px] font-extrabold text-royal mb-2">من نحن</h3>
      <p class="text-[13px] leading-7 text-ink-700">{{ company.intro }}</p>
    </section>

    <!-- Stats -->
    <section class="px-5 mt-5">
      <div class="grid grid-cols-4 gap-2 bg-white rounded-2xl p-3 shadow-soft ring-1 ring-ink-100">
        <div v-for="s in company.stats" :key="s.label" class="text-center">
          <span class="mx-auto mb-1.5 w-10 h-10 grid place-items-center rounded-xl bg-royal-50 text-royal">
            <AppIcon :name="s.icon" :size="18" />
          </span>
          <p class="text-[14px] font-extrabold text-ink-900 leading-none">{{ s.value }}</p>
          <p class="text-[10px] text-ink-500 mt-1">{{ s.label }}</p>
        </div>
      </div>
    </section>

    <!-- Vision -->
    <section class="px-5 mt-5">
      <h3 class="text-[15px] font-extrabold text-royal mb-2">رؤيتنا</h3>
      <p class="text-[13px] leading-7 text-ink-700">{{ company.vision }}</p>
    </section>

    <!-- Mission -->
    <section class="px-5 mt-5">
      <h3 class="text-[15px] font-extrabold text-royal mb-2">رسالتنا</h3>
      <p class="text-[13px] leading-7 text-ink-700">{{ company.mission }}</p>
    </section>

    <!-- Values -->
    <section class="px-5 mt-5">
      <h3 class="text-[15px] font-extrabold text-royal mb-2">قيمنا</h3>
      <div class="grid grid-cols-2 gap-3">
        <div
          v-for="v in company.values"
          :key="v.title"
          class="bg-white rounded-2xl p-3 shadow-soft ring-1 ring-ink-100"
        >
          <span class="w-9 h-9 grid place-items-center rounded-xl bg-gold/15 text-gold mb-2">
            <AppIcon name="sparkles" :size="16" />
          </span>
          <h4 class="text-[13px] font-bold text-ink-900">{{ v.title }}</h4>
          <p class="text-[11px] text-ink-500 leading-relaxed mt-0.5">{{ v.desc }}</p>
        </div>
      </div>
    </section>

    <div class="h-8"></div>
  </div>
</template>
