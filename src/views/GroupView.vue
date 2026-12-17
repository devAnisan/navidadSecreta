<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageTitle from '../components/PageTitle.vue'
import UserAvatar from '../components/UserAvatar.vue'
import ProfileCard from '../components/ProfileCard.vue'
import ConfirmModal from '../components/ConfirmModal.vue'
import Confetti from '../components/Confetti.vue'
import BoopBot from '../components/BoopBot.vue'
import Icon from '../components/Icon.vue'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { addMember, deleteGroup, getMyAssignment, removeMember, resetDraw, runDraw, setHelper, watchGroup } from '../services/groups'
import { cleanCode, createManagedProfile, fetchProfile, findByCode } from '../services/profiles'
import { GROUP_COLORS, formatDate } from '../utils/profile'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const toast = useToastStore()
const gid = route.params.id

const group = ref(null)
const state = ref('loading') // loading | ok | denied
const profiles = reactive({})
const receiver = ref(null)
let unsub

onMounted(() => {
  unsub = watchGroup(gid, (g) => {
    group.value = g
    state.value = g ? 'ok' : 'denied'
  }, () => { state.value = 'denied' })
})
onBeforeUnmount(() => unsub?.())

const isHost = computed(() => group.value?.hostUid === auth.user.uid)
const drawn = computed(() => group.value?.status === 'drawn')
const color = computed(() => GROUP_COLORS[group.value?.color] || GROUP_COLORS.bubble)
const members = computed(() => (group.value?.memberIds || [])
  .map((u) => profiles[u] || { uid: u, name: 'Cargando…', loading: true })
  .sort((a, b) => (b.uid === group.value.hostUid) - (a.uid === group.value.hostUid)))
const incomplete = computed(() => members.value.filter((m) => !m.loading && !m.completed))
const canDraw = computed(() => members.value.length >= 3 && !incomplete.value.length && !members.value.some((m) => m.loading))

// cargar perfiles de los miembros
watch(() => group.value?.memberIds?.join(','), async () => {
  // en paralelo (antes era uno por uno): cada perfil aparece apenas llega
  const ids = (group.value?.memberIds || []).filter((u) => !profiles[u])
  await Promise.all(ids.map(async (uid) => {
    try { const p = await fetchProfile(uid, true); if (p) profiles[uid] = p } catch (e) { console.error(e) }
  }))
}, { immediate: true })

// cargar mi asignacion cuando hay sorteo
const opened = ref('closed') // closed | opening | open
const confetti = ref(0)
watch(drawn, async (d) => {
  opened.value = 'closed'; receiver.value = null
  if (!d) return
  try {
    const uid = await getMyAssignment(gid, auth.user.uid)
    if (uid) receiver.value = await fetchProfile(uid, true)
  } catch (e) { console.error(e) }
}, { immediate: true })

function openGift() {
  if (opened.value !== 'closed' || !receiver.value) return
  opened.value = 'opening'
  setTimeout(() => { opened.value = 'open'; confetti.value++ }, 900)
}

// ---- agregar por ID ----
const codeInput = ref('')
const candidate = ref(null)
const searching = ref(false)
const addError = ref('')
const onCode = () => { codeInput.value = cleanCode(codeInput.value); candidate.value = null; addError.value = '' }

async function search() {
  addError.value = ''; candidate.value = null
  if (codeInput.value.length !== 5) { addError.value = 'El ID tiene 5 caracteres.'; return }
  searching.value = true
  try {
    const p = await findByCode(codeInput.value)
    if (!p) addError.value = 'No encontramos a nadie con ese ID. Revisa que esté bien escrito.'
    else if (group.value.memberIds.includes(p.uid)) addError.value = `${p.name || 'Esa persona'} ya está en el grupo `
    else candidate.value = p
  } catch (e) { console.error(e); addError.value = 'No pudimos buscar ahora mismo. Inténtalo otra vez.' }
  finally { searching.value = false }
}
async function confirmAdd() {
  const p = candidate.value
  try {
    await addMember(gid, p.uid)
    profiles[p.uid] = p
    toast.ok(`¡${p.name || 'Participante'} se unió al grupo!`)
    candidate.value = null; codeInput.value = ''
  } catch (e) { console.error(e); toast.error('No se pudo agregar a la persona.') }
}

// ---- perfil asistido (personas sin cuenta, ej. abuelos) ----
const showAssisted = ref(false)
const assistedName = ref('')
const creating = ref(false)
async function createAssisted() {
  const name = assistedName.value.trim()
  if (!name) return
  creating.value = true
  try {
    const p = await createManagedProfile(auth.user.uid, name)
    await addMember(gid, p.uid)
    profiles[p.uid] = p
    toast.ok(`${name} se agregó. Ahora completa su perfil.`)
    router.push(`/perfil/asistido/${p.uid}`)
  } catch (e) { console.error(e); toast.error('No se pudo crear el perfil asistido.') }
  finally { creating.value = false }
}

// ---- encargado de completar un perfil ----
const helperOf = (m) => group.value?.helpers?.[m.uid] || null
const helperName = (m) => profiles[helperOf(m)]?.name || 'otro participante'
const helperChoices = (m) => members.value.filter((x) => x.uid !== m.uid && !x.managedBy && !x.loading)
async function assignHelper(m, uid) {
  try {
    await setHelper(gid, m.uid, uid)
    toast.ok(uid ? `${profiles[uid]?.name || 'La persona'} ayudará con el perfil de ${m.name}.` : 'Encargado quitado.')
  } catch (e) { console.error(e); toast.error('No se pudo asignar el encargado.') }
}

// A quién le regala cada persona que yo administro (solo lo veo yo, en su nombre)
const managedByMe = computed(() => members.value.filter((m) => m.managedBy === auth.user.uid))
const managedReveal = reactive({})
async function showFor(m) {
  try {
    const uid = await getMyAssignment(gid, m.uid)
    managedReveal[m.uid] = uid ? await fetchProfile(uid, true) : 'none'
  } catch (e) { console.error(e); toast.error('No se pudo cargar la asignación.') }
}

// ---- acciones con confirmacion ----
const confirm = ref(null) // 'draw' | 'reset' | 'delete' | {remove: member}
const busy = ref(false)
const drawing = ref(false)
const shuffleName = ref('')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const confirmInfo = computed(() => {
  const c = confirm.value
  if (c === 'draw') return { emoji: '', title: '¿Hacemos el sorteo?', text: 'Cada persona verá solo a quién le toca regalar. ¡Ni tú podrás ver las de los demás!', ok: 'Sí, ¡sortear!' }
  if (c === 'reset') return { emoji: '', title: '¿Reiniciar el sorteo?', text: 'Se borrarán todas las asignaciones y podrás sortear de nuevo.', ok: 'Sí, reiniciar', danger: true }
  if (c === 'delete') return { emoji: '', title: '¿Eliminar el grupo?', text: 'Se borrará el grupo y el sorteo para todos. Esto no se puede deshacer.', ok: 'Sí, eliminar', danger: true }
  if (c?.remove) return { emoji: '', title: `¿Quitar a ${c.remove.name}?`, text: 'Podrás volver a agregar a esta persona con su ID cuando quieras.', ok: 'Sí, quitar', danger: true }
  return {}
})

async function doConfirm() {
  const c = confirm.value
  busy.value = true
  try {
    if (c === 'draw') {
      confirm.value = null
      drawing.value = true
      const names = members.value.map((m) => m.name)
      const tick = setInterval(() => { shuffleName.value = names[Math.floor(Math.random() * names.length)] }, 120)
      try { await Promise.all([runDraw(group.value), sleep(2800)]) } finally { clearInterval(tick); drawing.value = false }
      toast.ok('¡Sorteo listo! Cada quien ya puede ver a quién le toca ')
    } else if (c === 'reset') {
      await resetDraw(group.value); toast.ok('Sorteo reiniciado.')
    } else if (c === 'delete') {
      await deleteGroup(group.value); toast.ok('Grupo eliminado.'); router.replace('/inicio')
    } else if (c?.remove) {
      await removeMember(gid, c.remove.uid); toast.ok(`${c.remove.name} salió del grupo.`)
    }
  } catch (e) { console.error(e); toast.error('Algo falló. Inténtalo de nuevo.') }
  finally { busy.value = false; confirm.value = null }
}
</script>

<template>
  <div>
    <PageTitle :title="group?.name || 'Grupo'" :emoji="group?.emoji" back="/inicio" :subtitle="group ? (isHost ? 'Eres el anfitrión ' : 'Participante') : ''" />

    <div v-if="state === 'loading'" class="card text-center text-xl"><span class="spinner"></span><p>Cargando grupo…</p></div>
    <div v-else-if="state === 'denied'" class="card text-center">
      <p class="text-xl">Este grupo no existe o no tienes acceso.</p>
      <RouterLink to="/inicio" class="btn btn-primary mt-4">Volver al inicio</RouterLink>
    </div>

    <div v-else class="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-3">
      <!-- Info -->
      <section class="card anim-rise border-l-4 lg:col-span-3" :class="color.bar">
        <p v-if="group.description" class="mb-3 whitespace-pre-line break-words text-lg">{{ group.description }}</p>
        <div class="flex flex-wrap gap-2">
          <span class="chip gap-1.5 bg-ink/5 !text-base"><Icon name="users" size="h-5 w-5" />{{ group.memberIds.length }} {{ group.memberIds.length === 1 ? 'participante' : 'participantes' }}</span>
          <span v-if="group.budget" class="chip gap-1.5 bg-ink/5 !text-base"><Icon name="wallet" size="h-5 w-5" />Hasta {{ group.currency }}{{ group.budget.toLocaleString('es') }}</span>
          <span v-else class="chip gap-1.5 bg-ink/5 !text-base"><Icon name="wallet" size="h-5 w-5" />Sin presupuesto fijo</span>
          <span v-if="group.exchangeDate" class="chip gap-1.5 bg-ink/5 !text-base"><Icon name="calendar" size="h-5 w-5" />{{ formatDate(group.exchangeDate) }}</span>
          <span v-if="group.place" class="chip gap-1.5 bg-ink/5 !text-base"><Icon name="pin" size="h-5 w-5" />{{ group.place }}</span>
          <span class="chip !text-base" :class="drawn ? 'bg-mint-deep' : 'bg-ink/10'">{{ drawn ? 'Sorteo realizado' : 'Esperando sorteo' }}</span>
        </div>
        <p v-if="group.notes" class="mt-3 rounded-2xl bg-white px-4 py-3"><strong>Reglas:</strong> {{ group.notes }}</p>
      </section>

      <!-- Mi amigo secreto -->
      <section v-if="drawn" class="card anim-rise relative overflow-hidden text-center lg:col-span-3" style="--d: 100ms">
        <h2 class="text-3xl font-bold">Tu amigo secreto</h2>
        <template v-if="receiver">
          <div v-if="opened !== 'open'" class="py-4">
            <p class="mb-3 text-lg">¡Te tocó regalarle a alguien! Toca el regalo para descubrir a quién.</p>
            <button class="inline-block text-[8rem] leading-none transition hover:scale-110 sm:text-[10rem]" :class="opened === 'opening' ? 'anim-shake' : 'anim-float'" aria-label="Abrir regalo" @click="openGift">🎁</button>
            <p class="font-display text-xl font-semibold">{{ opened === 'opening' ? '¡Abriendo…!' : 'Toca para abrir' }}</p>
          </div>
          <div v-else class="anim-pop pt-2 text-left">
            <BoopBot state="success" :size="110" />
            <p class="mb-4 text-center text-xl">Le regalas a <strong class="font-display text-3xl">{{ receiver.name }}</strong> </p>
            <ProfileCard :profile="receiver" />
            <div class="mt-4 text-center"><button class="btn btn-sm" @click="opened = 'closed'">Ocultar (que nadie lo vea)</button></div>
          </div>
        </template>
        <p v-else class="py-6 text-lg">No encontramos tu asignación. Es posible que te hayan agregado después del sorteo; pídele al anfitrión que lo reinicie.</p>
      </section>

      <!-- Personas que administro -->
      <section v-if="drawn && managedByMe.length" class="card anim-rise lg:col-span-3" style="--d: 120ms">
        <h2 class="text-2xl font-bold">Personas que administras</h2>
        <p class="hint mb-3">Aquí ves a quién le regala cada una, en su nombre. Úsalo solo con ellas a tu lado, para no arruinar la sorpresa.</p>
        <ul class="space-y-2">
          <li v-for="m in managedByMe" :key="m.uid" class="flex flex-wrap items-center gap-3 rounded-xl border border-ink/10 p-3">
            <UserAvatar :user="m" size="h-10 w-10" text="text-xl" />
            <p class="min-w-0 flex-1 font-display text-lg font-semibold">{{ m.name }}</p>
            <template v-if="managedReveal[m.uid] && managedReveal[m.uid] !== 'none'">
              <p class="anim-pop">le regala a <strong>{{ managedReveal[m.uid].name }}</strong></p>
              <RouterLink :to="`/persona/${managedReveal[m.uid].uid}`" class="btn btn-sm btn-primary">Ver su perfil y deseos</RouterLink>
              <button class="btn btn-sm btn-ghost" @click="delete managedReveal[m.uid]">Ocultar</button>
            </template>
            <p v-else-if="managedReveal[m.uid] === 'none'" class="text-ink/60">Sin asignación</p>
            <button v-else class="btn btn-sm" @click="showFor(m)">Ver a quién le toca</button>
          </li>
        </ul>
      </section>

      <!-- Participantes -->
      <section class="card anim-rise lg:col-span-2" style="--d: 150ms">
        <h2 class="mb-4 text-2xl font-bold">Participantes</h2>
        <TransitionGroup name="list" tag="ul" class="relative space-y-3">
          <li v-for="m in members" :key="m.uid" class="flex items-center gap-3 rounded-2xl border border-ink/10 bg-ink/[0.03] p-3">
            <UserAvatar :user="m" size="h-14 w-14" text="text-3xl" />
            <div class="min-w-0 flex-1">
              <p class="truncate font-display text-lg font-semibold">{{ m.name || 'Sin nombre' }} <span v-if="m.uid === group.hostUid" class="chip ml-1 bg-white/80 !py-0.5">Anfitrión</span></p>
              <p class="flex flex-wrap gap-1.5 text-sm">
                <span v-if="m.code" class="chip bg-ink/5 !py-0.5">ID {{ m.code }}</span>
                <span v-if="m.managedBy" class="chip bg-ink/5 !py-0.5">Perfil asistido</span>
                <span v-if="!m.loading && !m.completed" class="chip bg-bubble !py-0.5">Perfil incompleto</span>
                <span v-if="helperOf(m) && !drawn" class="chip bg-sky !py-0.5">Encargado: {{ helperName(m) }}</span>
              </p>
              <label v-if="isHost && !drawn && !m.loading && (!m.completed || helperOf(m))" class="mt-2 flex items-center gap-2 text-sm font-bold">
                Encargado del perfil
                <select class="input !w-auto !py-1 text-sm" :value="helperOf(m) || ''" @change="assignHelper(m, $event.target.value)">
                  <option value="">Nadie</option>
                  <option v-for="h in helperChoices(m)" :key="h.uid" :value="h.uid">{{ h.name }}</option>
                </select>
              </label>
            </div>
            <RouterLink v-if="!drawn && helperOf(m) === auth.user.uid" :to="`/perfil/asistido/${m.uid}?g=${gid}`" class="btn btn-sm btn-mint">Completar su perfil</RouterLink>
            <RouterLink v-if="m.managedBy === auth.user.uid" :to="`/perfil/asistido/${m.uid}`" class="btn btn-sm">Editar</RouterLink>
            <RouterLink v-if="m.uid !== auth.user.uid && !m.loading" :to="`/persona/${m.uid}`" class="btn btn-sm">Ver perfil</RouterLink>
            <button v-if="isHost && !drawn && m.uid !== auth.user.uid" class="btn btn-sm btn-ghost" :aria-label="`Quitar a ${m.name}`" @click="confirm = { remove: m }">✕</button>
          </li>
        </TransitionGroup>
      </section>

      <!-- Panel anfitrion -->
      <section v-if="isHost" class="card anim-rise space-y-4 lg:col-span-1" style="--d: 220ms">
        <h2 class="text-2xl font-bold">Panel del anfitrión</h2>

        <div v-if="!drawn">
          <label class="label" for="code">Agregar persona por su ID</label>
          <form class="flex gap-2" @submit.prevent="search">
            <input id="code" v-model="codeInput" class="input text-center font-display text-xl font-semibold uppercase tracking-[0.25em]" maxlength="5" placeholder="ABC12" autocapitalize="characters" autocomplete="off" @input="onCode" />
            <button class="btn btn-sky shrink-0 !px-4" :disabled="searching || codeInput.length !== 5">{{ searching ? '…' : 'Buscar' }}</button>
          </form>
          <p v-if="addError" class="anim-shake mt-2 rounded-xl bg-bubble px-3 py-2 font-bold">{{ addError }}</p>
          <div v-if="candidate" class="anim-pop mt-3 rounded-2xl border border-ink/15 bg-white p-3 text-center">
            <UserAvatar :user="candidate" size="h-16 w-16" text="text-4xl" />
            <p class="mt-1 font-display text-xl font-semibold">{{ candidate.name || 'Sin nombre' }}</p>
            <p v-if="!candidate.completed" class="chip bg-bubble">Aún no completa su perfil</p>
            <p class="hint">¿Es la persona correcta?</p>
            <div class="mt-2 flex gap-2"><button class="btn btn-sm flex-1" @click="candidate = null">No</button><button class="btn btn-sm btn-mint flex-1" @click="confirmAdd">¡Sí, agregar!</button></div>
          </div>
        </div>

        <div v-if="!drawn" class="border-t border-ink/10 pt-4">
          <button class="btn btn-sm w-full" @click="showAssisted = !showAssisted"><Icon name="user-plus" />Agregar a alguien sin cuenta</button>
          <div class="collapse-box" :class="showAssisted && 'open'">
            <div>
              <form class="space-y-2 pt-3" @submit.prevent="createAssisted">
                <p class="hint !mt-0">Ideal para abuelos u otras personas sin correo. Tú llenas su perfil por ellas.</p>
                <input v-model="assistedName" class="input" maxlength="40" placeholder="Nombre, ej. Abuela Rosa" :tabindex="showAssisted ? 0 : -1" />
                <button class="btn btn-primary w-full" :disabled="creating || !assistedName.trim()">{{ creating ? 'Creando…' : 'Crear y completar su perfil' }}</button>
              </form>
            </div>
          </div>
        </div>

        <div class="space-y-2">
          <template v-if="!drawn">
            <button class="btn btn-primary w-full" :disabled="!canDraw" @click="confirm = 'draw'">Hacer el sorteo</button>
            <p v-if="group.memberIds.length < 3" class="hint">Necesitas al menos 3 personas para sortear.</p>
            <p v-else-if="incomplete.length" class="hint">Falta que completen su perfil: {{ incomplete.map((m) => m.name).join(', ') }}.</p>
          </template>
          <button v-else class="btn w-full" @click="confirm = 'reset'">Reiniciar sorteo</button>
          <button class="btn btn-ghost w-full !text-ink/70" @click="confirm = 'delete'">Eliminar grupo</button>
        </div>
      </section>
    </div>

    <ConfirmModal :open="!!confirm" :emoji="confirmInfo.emoji" :title="confirmInfo.title" :text="confirmInfo.text" :confirm-text="confirmInfo.ok" :danger="confirmInfo.danger" :busy="busy" @confirm="doConfirm" @cancel="confirm = null" />

    <!-- Animacion del sorteo -->
    <Transition name="modal">
      <div v-if="drawing" class="fixed inset-0 z-50 grid place-items-center bg-ink/[0.03] p-4 text-center">
        <div class="modal-box">
          <BoopBot state="waiting" :size="160" />
          <h2 class="mt-4 text-3xl font-bold">Mezclando nombres…</h2>
          <p class="mt-3 min-h-10 font-display text-3xl font-semibold text-ink/70">{{ shuffleName }}</p>
        </div>
      </div>
    </Transition>

    <Confetti v-if="confetti" :key="confetti" />
  </div>
</template>
