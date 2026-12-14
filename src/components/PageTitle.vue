<script setup>
import { useRouter } from 'vue-router'
const props = defineProps({
  title: String, subtitle: String, emoji: String,
  back: { type: [String, Boolean], default: '/inicio' }, // ruta fija; false = sin boton
})
const router = useRouter()
function volver() {
  if (typeof props.back === 'string') router.push(props.back)
  else router.back()
}
</script>

<template>
  <div class="card anim-pop mb-5 flex min-h-24 items-center gap-3">
    <button v-if="back !== false" class="btn btn-sm shrink-0" @click="volver"><span class="text-lg">←</span><span class="hidden sm:inline">Volver</span></button>
    <div class="min-w-0 flex-1">
      <h1 class="truncate font-display text-2xl font-bold sm:text-3xl"><span v-if="emoji" class="mr-1">{{ emoji }}</span>{{ title }}</h1>
      <p v-if="subtitle" class="text-sm text-ink/70 sm:text-base">{{ subtitle }}</p>
    </div>
    <slot />
  </div>
</template>
