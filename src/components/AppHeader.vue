<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import UserAvatar from './UserAvatar.vue'

const auth = useAuthStore()
const router = useRouter()
async function salir() {
  await auth.logout()
  router.push({ name: 'auth' })
}
</script>

<template>
  <!-- Altura fija: el header nunca cambia entre pantallas -->
  <header class="sticky top-0 z-30 h-16 w-full border-b border-ink/10 bg-white/90 backdrop-blur">
    <div class="flex h-full items-center justify-between gap-2 px-4 sm:px-6 lg:px-10">
      <RouterLink :to="auth.user ? '/inicio' : '/'" class="flex items-center gap-2 font-display text-xl font-bold text-ink sm:text-2xl">
        <span class="anim-wiggle inline-block text-3xl">🎁</span>
        <span class="leading-none">Navidad <span class="text-bubble-deep">Secreta</span></span>
      </RouterLink>

      <nav v-if="auth.user" class="flex items-center gap-2">
        <RouterLink v-if="auth.profile?.completed" to="/inicio" class="nav-btn" aria-label="Inicio">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg><span class="hidden sm:inline">Inicio</span>
        </RouterLink>
        <RouterLink to="/perfil" class="nav-btn" aria-label="Mi perfil">
          <UserAvatar :user="auth.profile" size="h-6 w-6" text="text-sm" />
          <span class="hidden sm:inline">Mi perfil</span>
        </RouterLink>
        <button class="nav-btn" aria-label="Salir" @click="salir">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg><span class="hidden sm:inline">Salir</span>
        </button>
      </nav>
    </div>
  </header>
</template>
