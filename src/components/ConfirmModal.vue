<script setup>
defineProps({
  open: Boolean, title: String, text: String, emoji: { type: String, default: '' },
  confirmText: { type: String, default: 'Sí, continuar' }, danger: Boolean, busy: Boolean,
})
defineEmits(['confirm', 'cancel'])
</script>

<template>
  <Transition name="modal">
    <div v-if="open" class="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" @click.self="$emit('cancel')">
      <div class="modal-box card w-full max-w-md text-center">
        <div class="mb-2 text-5xl">{{ emoji }}</div>
        <h3 class="text-2xl font-bold">{{ title }}</h3>
        <p class="mt-2 text-ink/80">{{ text }}</p>
        <div class="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <button class="btn" :disabled="busy" @click="$emit('cancel')">Cancelar</button>
          <button class="btn" :class="danger ? 'btn-primary' : 'btn-mint'" :disabled="busy" @click="$emit('confirm')">
            {{ busy ? 'Un momento…' : confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
