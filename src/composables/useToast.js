import { ref } from 'vue'

const toasts = ref([])

export function useToast() {
  function push(message, type = 'success') {
    const id = Date.now() + Math.random()
    toasts.value.push({ id, message, type })
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id)
    }, 2200)
  }
  return { toasts, push }
}
