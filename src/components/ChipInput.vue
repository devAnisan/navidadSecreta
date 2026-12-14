<script setup>
import { ref } from 'vue'
const props = defineProps({
  modelValue: { type: Array, default: () => [] }, placeholder: String,
  max: { type: Number, default: 15 }, tone: { type: String, default: 'bg-ink/5' },
})
const emit = defineEmits(['update:modelValue'])
const text = ref('')

function add() {
  const parts = text.value.split(',').map((s) => s.trim()).filter(Boolean)
  if (!parts.length) return
  const next = [...props.modelValue]
  for (const p of parts) {
    if (next.length >= props.max) break
    if (!next.some((x) => x.toLowerCase() === p.toLowerCase())) next.push(p.slice(0, 40))
  }
  emit('update:modelValue', next)
  text.value = ''
}
const remove = (i) => emit('update:modelValue', props.modelValue.filter((_, k) => k !== i))
</script>

<template>
  <div>
    <div class="flex gap-2">
      <input v-model="text" class="input" :placeholder="placeholder" enterkeyhint="done" @keydown.enter.prevent="add" @blur="add" />
      <button type="button" class="btn btn-mint shrink-0 !px-4" aria-label="Añadir" @click="add">＋</button>
    </div>
    <TransitionGroup name="list" tag="div" class="relative mt-3 flex flex-wrap gap-2">
      <span v-for="(c, i) in modelValue" :key="c" class="chip border border-ink/10 py-1.5 !text-base" :class="tone">
        {{ c }}
        <button type="button" class="ml-1 grid h-6 w-6 place-items-center rounded-full bg-white/70 text-sm leading-none hover:bg-white" :aria-label="`Quitar ${c}`" @click="remove(i)">✕</button>
      </span>
    </TransitionGroup>
  </div>
</template>
