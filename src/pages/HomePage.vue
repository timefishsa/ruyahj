<script setup>
import HomeHeader from '@/components/HomeHeader.vue'
import StatusBar from '@/components/StatusBar.vue'
import SponsoredSlider from '@/components/SponsoredSlider.vue'
import ServiceGrid from '@/components/ServiceGrid.vue'
import SectionHeader from '@/components/SectionHeader.vue'
import FeaturedBillboardCard from '@/components/FeaturedBillboardCard.vue'
import DesignPreviewCard from '@/components/DesignPreviewCard.vue'
import SocialFAB from '@/components/SocialFAB.vue'
import BookingSheet from '@/components/BookingSheet.vue'
import { ref } from 'vue'
import { getFeaturedBillboards } from '@/data/billboards'
import { sponsoredAds, sliderConfig, homeServices, designs } from '@/data/services'

const featured = getFeaturedBillboards()
const sheetOpen = ref(false)
const selected = ref(null)
function openBooking(b) {
  selected.value = b
  sheetOpen.value = true
}
</script>

<template>
  <div class="min-h-screen">
    <StatusBar />
    <HomeHeader />

    <SponsoredSlider :ads="sponsoredAds" :autoplay-ms="sliderConfig.autoplayMs" :show-dots="sliderConfig.showDots" />

    <ServiceGrid :services="homeServices" />

    <SectionHeader title="لوحات مميزة" to="/billboards" />
    <div class="px-5 -mx-5">
      <div class="px-5 flex gap-3 overflow-x-auto no-scrollbar pb-1">
        <FeaturedBillboardCard
          v-for="b in featured"
          :key="b.id"
          :billboard="b"
          @click="openBooking(b)"
          class="cursor-pointer"
        />
      </div>
    </div>

    <SectionHeader title="تصاميم وإبداع" to="/designs" />
    <div class="px-5 -mx-5">
      <div class="px-5 flex gap-3 overflow-x-auto no-scrollbar pb-1">
        <DesignPreviewCard v-for="d in designs.slice(0, 6)" :key="d.id" :design="d" />
      </div>
    </div>

    <div class="h-6"></div>

    <SocialFAB />
    <BookingSheet :open="sheetOpen" :billboard="selected" @close="sheetOpen = false" />
  </div>
</template>
