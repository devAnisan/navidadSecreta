<script setup>
const colors = ['#f2a0ad', '#d6455d', '#8fcfa9', '#2f8f63', '#ffffff']
const pieces = Array.from({ length: 60 }, (_, i) => ({
  left: Math.random() * 100, dx: (Math.random() - 0.5) * 240, rot: 360 + Math.random() * 720,
  t: 2.2 + Math.random() * 1.6, dl: Math.random() * 0.5, c: colors[i % colors.length],
}))
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
    <i
      v-for="(p, i) in pieces" :key="i" class="confetti-piece"
      :style="{ left: p.left + '%', background: p.c, '--dx': p.dx + 'px', '--rot': p.rot + 'deg', '--t': p.t + 's', '--dl': p.dl + 's' }"
    />
  </div>
</template>
