<script setup>
import { computed } from 'vue'
const props = defineProps({ user: Object, size: { type: String, default: 'h-12 w-12' }, text: { type: String, default: 'text-2xl' } })
const tones = ['bg-bubble', 'bg-mint', 'bg-sky', 'bg-butter', 'bg-lilac', 'bg-peach']
const tone = computed(() => {
  const s = props.user?.name || props.user?.code || 'x'
  return tones[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % tones.length]
})
</script>

<template>
  <span class="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink/15" :class="[size, tone]">
    <img v-if="user?.photo" :src="user.photo" :alt="user.name" class="h-full w-full object-cover" />
    <span v-else :class="text">{{ user?.avatar || (user?.name || '?').charAt(0).toUpperCase() }}</span>
  </span>
</template>
