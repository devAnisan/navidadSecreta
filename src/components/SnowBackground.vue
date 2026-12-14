<script setup>
// Copos deterministas (no cambian entre renders). Solo decoracion, no capturan clics.
const flakes = Array.from({ length: 9 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 10 + ((i * 7) % 14),
  dur: 14 + ((i * 5) % 14),
  delay: -((i * 3) % 20),
  dx: ((i % 2 ? 1 : -1) * (20 + ((i * 11) % 50))),
  ch: i % 3 === 0 ? '❄' : i % 3 === 1 ? '✦' : '•',
}))
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
    <span
      v-for="(f, i) in flakes" :key="i" class="snowflake text-ink/15"
      :style="{ left: f.left + '%', fontSize: f.size + 'px', animationDuration: f.dur + 's', animationDelay: f.delay + 's', '--dx': f.dx + 'px' }"
    >{{ f.ch }}</span>
  </div>
</template>
