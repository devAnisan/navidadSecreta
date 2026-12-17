<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { watchMyGroups } from '../services/groups'
import Icon from '../components/Icon.vue'
import UserAvatar from '../components/UserAvatar.vue'
import { GROUP_COLORS, formatDate } from '../utils/profile'

const auth = useAuthStore()
const toast = useToastStore()
const groups = ref([])
const loading = ref(true)
let unsub

onMounted(() => {
  unsub = watchMyGroups(auth.user.uid, (l) => { groups.value = l; loading.value = false }, () => { loading.value = false; toast.error('No pudimos cargar tus grupos.') })
})
onBeforeUnmount(() => unsub?.())

async function copyId() {
  try { await navigator.clipboard.writeText(auth.profile.code); toast.ok('¡ID copiado! Pégalo en el chat del grupo.') }
  catch { toast.error('No se pudo copiar, anótalo a mano ') }
}
async function shareId() {
  const text = `Hola! Mi ID en Navidad Secreta es ${auth.profile.code} Agrégame a tu grupo.`
  if (navigator.share) { try { await navigator.share({ text }) } catch { /* cancelado */ } }
  else copyId()
}
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-3">
    <!-- Mi tarjeta -->
    <section class="card anim-pop lg:col-span-1">
      <div class="flex items-center gap-4">
        <UserAvatar :user="auth.profile" size="h-20 w-20" text="text-5xl" />
        <div class="min-w-0">
          <p class="text-sm font-bold text-ink/70">¡Hola!</p>
          <h1 class="truncate text-3xl font-bold">{{ auth.profile.name }}</h1>
        </div>
      </div>
      <div class="mt-5 rounded-2xl border border-dashed border-ink/40 bg-white/80 p-4 text-center">
        <p class="font-display font-semibold">Tu ID para los grupos</p>
        <p class="my-1 font-display text-5xl font-bold tracking-[0.2em] sm:text-6xl">{{ auth.profile.code }}</p>
        <p class="hint">Dáselo a quien organiza el grupo para que te agregue.</p>
        <div class="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-center lg:flex-col xl:flex-row">
          <button class="btn btn-sm btn-butter" @click="copyId">Copiar</button>
          <button class="btn btn-sm btn-mint" @click="shareId">Compartir</button>
        </div>
      </div>
      <RouterLink to="/perfil" class="btn btn-sky mt-4 w-full">Editar mi perfil</RouterLink>
    </section>

    <!-- Mis grupos -->
    <section class="space-y-5 lg:col-span-2">
      <div class="card anim-pop flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" style="--d: 100ms">
        <div>
          <h2 class="text-2xl font-bold">Mis grupos</h2>
          <p class="text-ink/80">Aquí están todos tus intercambios.</p>
        </div>
        <RouterLink to="/grupos/nuevo" class="btn btn-primary">＋ Crear grupo</RouterLink>
      </div>

      <div v-if="loading" class="card text-center text-xl"><span class="spinner"></span><p>Cargando tus grupos…</p></div>

      <div v-else-if="!groups.length" class="card anim-pop text-center" style="--d: 200ms">
        <h3 class="mt-2 text-2xl font-bold">Aún no estás en ningún grupo</h3>
        <p class="mt-1 text-lg">Crea uno nuevo o dale tu ID <strong>{{ auth.profile.code }}</strong> a quien organice el tuyo.</p>
        <RouterLink to="/grupos/nuevo" class="btn btn-primary mt-4">＋ Crear mi primer grupo</RouterLink>
      </div>

      <div v-else class="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
        <RouterLink
          v-for="(g, i) in groups" :key="g.id" :to="`/grupos/${g.id}`"
          class="card anim-pop block border-l-4 transition hover:border-ink/30" :class="GROUP_COLORS[g.color]?.bar || 'border-l-bubble-deep'" :style="{ '--d': 150 + i * 80 + 'ms' }"
        >
          <div class="flex items-start gap-3">
            <span class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-ink/15 bg-white text-3xl">{{ g.emoji }}</span>
            <div class="min-w-0 flex-1">
              <h3 class="truncate text-xl font-bold">{{ g.name }}</h3>
              <p v-if="g.description" class="line-clamp-2 text-ink/80">{{ g.description }}</p>
            </div>
          </div>
          <div class="mt-3 flex flex-wrap gap-2">
            <span class="chip gap-1.5 bg-ink/5"><Icon name="users" />{{ g.memberIds.length }} {{ g.memberIds.length === 1 ? 'participante' : 'participantes' }}</span>
            <span v-if="g.budget" class="chip gap-1.5 bg-ink/5"><Icon name="wallet" />{{ g.currency }}{{ g.budget.toLocaleString('es') }}</span>
            <span v-if="g.exchangeDate" class="chip gap-1.5 bg-ink/5"><Icon name="calendar" />{{ formatDate(g.exchangeDate) }}</span>
            <span class="chip" :class="g.status === 'drawn' ? 'bg-mint-deep' : 'bg-ink/10'">{{ g.status === 'drawn' ? 'Sorteado' : 'Esperando sorteo' }}</span>
            <span v-if="g.hostUid === auth.user.uid" class="chip bg-ink/5">Anfitrión</span>
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
