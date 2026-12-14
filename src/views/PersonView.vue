<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import PageTitle from '../components/PageTitle.vue'
import ProfileCard from '../components/ProfileCard.vue'
import { fetchProfile } from '../services/profiles'

const route = useRoute()
const profile = ref(null)
const loading = ref(true)
onMounted(async () => {
  try { profile.value = await fetchProfile(route.params.uid) } catch (e) { console.error(e) }
  loading.value = false
})
</script>

<template>
  <div>
    <PageTitle :title="profile ? `Perfil de ${profile.name}` : 'Perfil'" emoji="" :back="false" />
    <div v-if="loading" class="card text-center text-xl"><span class="spinner"></span><p>Cargando…</p></div>
    <ProfileCard v-else-if="profile" :profile="profile" />
    <div v-else class="card text-center text-xl">No encontramos a esta persona </div>
  </div>
</template>
