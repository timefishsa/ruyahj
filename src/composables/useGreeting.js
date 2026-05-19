import { computed } from 'vue'

export function useGreeting() {
  const greeting = computed(() => {
    const h = new Date().getHours()
    if (h >= 5 && h < 12) return { text: 'صباح الخير', icon: 'sun' }
    if (h >= 12 && h < 17) return { text: 'مساء النور', icon: 'sun' }
    if (h >= 17 && h < 22) return { text: 'مساء الخير', icon: 'sunset' }
    return { text: 'مساء الخير', icon: 'moon' }
  })
  return { greeting }
}
