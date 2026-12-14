<script setup>
import PageTitle from '../components/PageTitle.vue'
</script>

<template>
  <div>
    <PageTitle title="Ups, aquí no hay nada" emoji="" back="/" />
    <div class="card text-center">
      <p class="mt-3 text-xl">Esta página se derritió. Vuelve al inicio y seguimos.</p>
      <RouterLink to="/" class="btn btn-primary mt-4">Ir al inicio</RouterLink>
    </div>
  </div>
</template>
