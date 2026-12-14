<script setup>
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import SnowBackground from './components/SnowBackground.vue'
import ToastHost from './components/ToastHost.vue'
</script>

<template>
  <div class="relative flex min-h-dvh flex-col">
    <SnowBackground />
    <AppHeader />
    <!-- Mismo padding y ancho completo en TODAS las vistas -->
    <main class="relative z-10 w-full flex-1 px-4 py-5 sm:px-6 lg:px-10">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <AppFooter />
    <ToastHost />
  </div>
</template>
