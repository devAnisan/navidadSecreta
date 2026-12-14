import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastStore = defineStore('toast', () => {
  const items = ref([])
  let n = 0
  function push(text, type = 'ok', ms = 3500) {
    const id = ++n
    items.value.push({ id, text, type })
    setTimeout(() => { items.value = items.value.filter((t) => t.id !== id) }, ms)
  }
  return { items, ok: (t) => push(t, 'ok'), error: (t) => push(t, 'error', 5000) }
})
