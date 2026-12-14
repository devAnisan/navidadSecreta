<script setup>
import { ref } from 'vue'
const props = defineProps({ modelValue: { type: Array, default: () => [] }, max: { type: Number, default: 20 } })
const emit = defineEmits(['update:modelValue'])
const text = ref('')
const link = ref('')
const showLink = ref(false)

function add() {
  const t = text.value.trim()
  if (!t || props.modelValue.length >= props.max) return
  const l = link.value.trim()
  const url = l && !/^https?:\/\//i.test(l) ? `https://${l}` : l
  emit('update:modelValue', [...props.modelValue, { id: crypto.randomUUID(), text: t.slice(0, 80), link: url }])
  text.value = ''; link.value = ''; showLink.value = false
}
const remove = (id) => emit('update:modelValue', props.modelValue.filter((w) => w.id !== id))
</script>

<template>
  <div>
    <div class="flex gap-2">
      <input v-model="text" class="input" placeholder="Ej. Un libro de cocina, unas pantuflas…" enterkeyhint="done" @keydown.enter.prevent="add" />
      <button type="button" class="btn btn-primary shrink-0 !px-4" aria-label="Añadir regalo" @click="add">＋</button>
    </div>
    <button type="button" class="mt-2 text-sm font-bold underline decoration-dotted" @click="showLink = !showLink">
      {{ showLink ? 'Quitar enlace' : 'Agregar enlace (opcional)' }}
    </button>
    <input v-if="showLink" v-model="link" class="input mt-2" placeholder="Pega aquí el enlace de la tienda" inputmode="url" @keydown.enter.prevent="add" />

    <TransitionGroup name="list" tag="ul" class="relative mt-4 space-y-2">
      <li v-for="w in modelValue" :key="w.id" class="flex items-center gap-3 rounded-2xl border border-ink/10 bg-ink/[0.03] px-3 py-2.5">
        <div class="min-w-0 flex-1">
          <p class="break-words font-bold">{{ w.text }}</p>
          <a v-if="w.link" :href="w.link" target="_blank" rel="noopener" class="block truncate text-sm font-semibold text-ink/70 underline">{{ w.link }}</a>
        </div>
        <button type="button" class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/80 hover:bg-white" :aria-label="`Quitar ${w.text}`" @click="remove(w.id)">✕</button>
      </li>
    </TransitionGroup>
  </div>
</template>
