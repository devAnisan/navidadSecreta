<script setup>
// Robot animado (BoopFace). state: 'waiting' | 'success'
import { onMounted, ref, watch } from 'vue'
import 'boopface'

const props = defineProps({
  state: { type: String, default: 'waiting' },
  size: { type: Number, default: 140 },
})

const el = ref(null)

function apply() {
  const a = el.value
  if (!a) return
  try {
    if (props.state === 'success') a.play?.('success')
    else a.startWaiting?.({ variant: 'bloom' })
  } catch (e) { console.warn('BoopFace', e) }
}

onMounted(async () => {
  await customElements.whenDefined('boop-face')
  apply()
})
watch(() => props.state, apply)
</script>

<template>
  <div class="flex justify-center" aria-hidden="true">
    <boop-face ref="el" :style="{ width: size + 'px', height: size + 'px' }" skin="705" />
  </div>
</template>
