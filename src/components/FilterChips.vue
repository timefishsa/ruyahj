<script setup>
defineProps({
  options: { type: Array, required: true },
  modelValue: { type: [String, Number], required: true },
})
defineEmits(['update:modelValue'])
</script>

<template>
  <div class="flex gap-2 overflow-x-auto no-scrollbar px-5 -mx-5">
    <button
      v-for="opt in options"
      :key="opt"
      @click="$emit('update:modelValue', opt)"
      class="tap shrink-0 px-4 py-2 rounded-full text-[12px] font-bold transition-colors"
      :class="
        modelValue === opt
          ? 'bg-royal text-white shadow-soft'
          : 'bg-white text-ink-700 ring-1 ring-ink-100'
      "
    >
      {{ opt }}
    </button>
  </div>
</template>
