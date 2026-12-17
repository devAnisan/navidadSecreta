<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageTitle from '../components/PageTitle.vue'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { createGroup } from '../services/groups'
import { GROUP_COLORS, GROUP_EMOJIS } from '../utils/profile'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()
const busy = ref(false)
const f = reactive({
  name: '', description: '', emoji: '🎄', color: 'bubble', hasBudget: true, budget: '', currency: '₡',
  exchangeDate: '', place: '', notes: '',
})

async function submit() {
  if (!f.name.trim()) return
  busy.value = true
  try {
    const ref = await createGroup(auth.user.uid, f)
    toast.ok('¡Grupo creado! Ahora agrega a los participantes.')
    router.replace(`/grupos/${ref.id}`)
  } catch (e) { console.error(e); toast.error('No se pudo crear el grupo. Inténtalo de nuevo.') }
  finally { busy.value = false }
}
</script>

<template>
  <div>
    <PageTitle title="Nuevo grupo" emoji="" subtitle="Tú serás el anfitrión: agregas a la gente y haces el sorteo." />
    <form class="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2" @submit.prevent="submit">
      <section class="card anim-rise space-y-4">
        <h2 class="text-2xl font-bold">Lo básico</h2>
        <div><label class="label" for="gn">Nombre del grupo *</label><input id="gn" v-model="f.name" class="input" maxlength="50" placeholder="Ej. Amigo secreto de la oficina" required /></div>
        <div><label class="label" for="gd">Descripción</label><textarea id="gd" v-model="f.description" class="input min-h-24" maxlength="250" placeholder="Cuéntales de qué va el intercambio…"></textarea></div>
        <div>
          <p class="label">Un emoji para el grupo</p>
          <div class="flex flex-wrap gap-2">
            <button v-for="e in GROUP_EMOJIS" :key="e" type="button" class="grid h-12 w-12 place-items-center rounded-2xl border bg-white text-2xl transition hover:scale-110" :class="f.emoji === e ? 'border-ink' : 'border-ink/10'" @click="f.emoji = e">{{ e }}</button>
          </div>
        </div>
        <div>
          <p class="label">Color de la tarjeta</p>
          <div class="flex flex-wrap gap-3">
            <button v-for="(c, k) in GROUP_COLORS" :key="k" type="button" :aria-label="k" class="h-10 w-10 rounded-full border transition hover:scale-110" :class="[c.deep, f.color === k ? 'border-ink ring-2 ring-white' : 'border-transparent']" @click="f.color = k"></button>
          </div>
        </div>
      </section>

      <section class="card anim-rise space-y-4" style="--d: 100ms">
        <h2 class="text-2xl font-bold">Detalles del intercambio</h2>
        <label class="flex cursor-pointer items-center gap-3 rounded-2xl bg-white px-4 py-3 font-bold">
          <input v-model="f.hasBudget" type="checkbox" class="h-6 w-6 accent-[#2f8f63]" /> ¿Hay presupuesto para el regalo?
        </label>
        <div v-if="f.hasBudget" class="anim-pop grid grid-cols-[6rem_1fr] gap-3">
          <div><label class="label" for="cur">Moneda</label>
            <select id="cur" v-model="f.currency" class="input"><option>₡</option><option>$</option><option>€</option></select></div>
          <div><label class="label" for="bud">Monto máximo</label><input id="bud" v-model="f.budget" type="number" min="0" inputmode="numeric" class="input" placeholder="Ej. 10000" /></div>
        </div>
        <div><label class="label" for="dt">Fecha del intercambio</label><input id="dt" v-model="f.exchangeDate" type="date" class="input" /></div>
        <div><label class="label" for="pl">Lugar</label><input id="pl" v-model="f.place" class="input" maxlength="80" placeholder="Ej. Casa de la abuela, oficina, Zoom…" /></div>
        <div><label class="label" for="nt">Reglas o ideas extra</label><textarea id="nt" v-model="f.notes" class="input min-h-24" maxlength="300" placeholder="Ej. Regalo hecho a mano, envuelto con cariño…"></textarea></div>
      </section>

      <div class="card anim-rise flex flex-col gap-3 sm:flex-row sm:justify-end lg:col-span-2" style="--d: 200ms">
        <button type="button" class="btn" @click="router.push('/inicio')">Cancelar</button>
        <button class="btn btn-primary" :disabled="busy || !f.name.trim()">{{ busy ? 'Creando…' : 'Crear grupo' }}</button>
      </div>
    </form>
  </div>
</template>
