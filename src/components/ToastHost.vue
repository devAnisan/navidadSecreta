<script setup>
import { useToastStore } from '../stores/toast'
const toast = useToastStore()
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
    <div
      v-for="t in toast.items" :key="t.id"
      class="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl border border-ink/10 border-l-4 bg-white px-4 py-3 font-semibold shadow-lg"
      :class="t.type === 'error' ? 'bg-bubble' : 'bg-ink/5'"
      style="animation: toast-in .3s ease-out both"
    >
      <span class="text-2xl">{{ t.type === 'error' ? '' : '' }}</span>{{ t.text }}
    </div>
  </div>
</template>
