<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageTitle from '../components/PageTitle.vue'
import UserAvatar from '../components/UserAvatar.vue'
import ChipInput from '../components/ChipInput.vue'
import WishlistEditor from '../components/WishlistEditor.vue'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { fetchProfile, saveProfile } from '../services/profiles'
import { canHelp } from '../services/groups'
import { AVATARS, FAV_FIELDS, REQUIRED, normalizeProfile, progress, resizeImage, zodiac } from '../utils/profile'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()
const route = useRoute()
// Perfil asistido: se edita el perfil de otra persona que yo administro
const managedUid = route.params.uid || null
// Encargado designado por el anfitrion de un grupo (?g=<id del grupo>)
const helperGid = route.query.g ? String(route.query.g) : null
const targetUid = managedUid || auth.user.uid
const loading = ref(!!managedUid)
const editing = ref(!managedUid && !!auth.profile?.completed) // editar vs. completar por primera vez

const form = reactive(normalizeProfile(managedUid ? {} : JSON.parse(JSON.stringify(auth.profile))))
const step = ref(0)
const saving = ref(false)
const fileInput = ref(null)
const moreAvatars = ref(false)
const shownAvatars = computed(() => (moreAvatars.value || AVATARS.indexOf(form.avatar) >= 7 ? AVATARS : AVATARS.slice(0, 7)))
// Los gustos opcionales se esconden salvo que ya tengan datos
const hasExtraFavs = () => FAV_FIELDS.slice(3).some((f) => form.favorites[f.key]?.length)
const moreFavs = ref(hasExtraFavs())
const shownFavs = computed(() => (moreFavs.value ? FAV_FIELDS : FAV_FIELDS.slice(0, 3)))

onMounted(async () => {
  if (!managedUid) return
  const p = await fetchProfile(managedUid, true).catch(() => null)
  const allowed = p && (p.managedBy === auth.user.uid
    || (helperGid && p.uid !== auth.user.uid && await canHelp(helperGid, managedUid, auth.user.uid).catch(() => false)))
  if (!allowed) {
    toast.error('No puedes editar este perfil.')
    return router.replace('/inicio')
  }
  Object.assign(form, normalizeProfile(JSON.parse(JSON.stringify(p))))
  editing.value = !!p.completed
  moreFavs.value = hasExtraFavs()
  loading.value = false
})

const steps = [
  { t: 'Sobre ti', need: ['name', 'avatar', 'bio', 'birthday'] },
  { t: 'Tus gustos', need: ['hobbies'] },
  { t: 'Tus deseos', need: ['wishlist'] },
  { t: 'Detalles', need: [] },
]
const prog = computed(() => progress(form))
const sign = computed(() => zodiac(form.birthday))
const stepMissing = (i) => REQUIRED.filter((r) => steps[i].need.includes(r.key) && !r.ok(form))
const stepOk = (i) => stepMissing(i).length === 0
const hint = computed(() => stepMissing(step.value).map((m) => m.label).join(', '))

async function pickPhoto(e) {
  const file = e.target.files?.[0]
  if (!file) return
  try { form.photo = await resizeImage(file); form.avatar = null }
  catch { toast.error('No pudimos leer esa foto, prueba con otra.') }
  e.target.value = ''
}
function pickAvatar(a) { form.avatar = a; form.photo = null }

function next() { if (stepOk(step.value)) step.value++ }
function goto(i) { if (i <= step.value || editing || [...Array(i).keys()].every(stepOk)) step.value = i }

async function save() {
  if (!prog.value.complete) { toast.error(`Aún falta: ${prog.value.missing.map((m) => m.label).join(', ')}`); return }
  saving.value = true
  try {
    const asHelper = managedUid && helperGid && form.managedBy !== auth.user.uid
    const data = await saveProfile(targetUid, form, asHelper ? { gid: helperGid, name: auth.profile?.name || '' } : null)
    if (!managedUid) auth.profile = { ...auth.profile, ...data }
    toast.ok(managedUid ? `Perfil de ${form.name} guardado.` : editing.value ? '¡Perfil actualizado!' : '¡Perfil listo! Ya puedes unirte a grupos.')
    if (managedUid) router.back()
    else router.push('/inicio')
  } catch (e) { console.error(e); toast.error('No se pudo guardar. Revisa tu conexión e inténtalo otra vez.') }
  finally { saving.value = false }
}
</script>

<template>
  <div>
    <div v-if="loading" class="card text-center"><span class="spinner"></span></div>
    <div v-else>
    <PageTitle
      :title="managedUid ? `Perfil de ${form.name || 'participante'}` : editing ? 'Mi perfil' : '¡Completa tu perfil!'"
      :back="managedUid ? true : editing ? '/inicio' : false"
      :subtitle="managedUid ? 'Llénalo tú o junto a esa persona: así quien le regale sabrá qué le encantaría.' : editing ? 'Cambia lo que quieras y guarda.' : 'Así quien te regale algo sabrá qué te encantaría.'"
    />

    <p v-if="!managedUid && form.assistedByName" class="anim-pop mb-5 rounded-2xl bg-ink/5 px-4 py-3 font-bold">🤝 {{ form.assistedByName }} te ayudó a llenar tu perfil. Revísalo y cambia lo que quieras.</p>

    <!-- Progreso y pasos -->
    <div class="card anim-rise mb-5">
      <div class="mb-3 flex items-center justify-between font-display font-semibold">
        <span>Paso {{ step + 1 }} de {{ steps.length }}</span><span>{{ prog.pct }}% completo</span>
      </div>
      <div class="h-3 overflow-hidden rounded-full bg-white/80"><div class="h-full rounded-full bg-mint-deep transition-all duration-500" :style="{ width: prog.pct + '%' }"></div></div>
      <div class="mt-4 grid grid-cols-4 gap-2">
        <button v-for="(s, i) in steps" :key="s.t" class="flex flex-col items-center gap-1 rounded-2xl border px-1 py-2 text-xs font-bold transition sm:text-sm" :class="i === step ? 'border-ink bg-white' : 'border-transparent bg-transparent'" @click="goto(i)">
          <span class="grid h-8 w-8 place-items-center rounded-full border border-ink font-display text-base" :class="stepOk(i) && i < step ? 'bg-mint-deep text-white' : 'bg-white'">{{ stepOk(i) && i < step ? '✓' : i + 1 }}</span>{{ s.t }}
        </button>
      </div>
    </div>

    <Transition name="page" mode="out-in">
      <!-- PASO 1 -->
      <section v-if="step === 0" key="s0" class="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
        <div class="card">
          <h2 class="mb-1 text-2xl font-bold">Tu foto</h2>
          <p class="hint mb-4">Sube una foto o elige un avatar divertido.</p>
          <div class="flex flex-col items-center gap-4">
            <UserAvatar :user="form" size="h-32 w-32" text="text-7xl" />
            <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="pickPhoto" />
            <button class="btn btn-sky" @click="fileInput.click()">{{ form.photo ? 'Cambiar foto' : 'Subir foto' }}</button>
          </div>
          <p class="label mt-5">…o elige un avatar</p>
          <div class="grid grid-cols-4 gap-2 sm:grid-cols-8 lg:grid-cols-4 xl:grid-cols-8">
            <button v-for="a in shownAvatars" :key="a" class="grid aspect-square place-items-center rounded-2xl border bg-white text-3xl transition hover:scale-110" :class="form.avatar === a ? 'border-ink' : 'border-ink/10'" @click="pickAvatar(a)">{{ a }}</button>
            <button v-if="shownAvatars.length < AVATARS.length" class="grid aspect-square place-items-center rounded-2xl border border-dashed border-ink/40 bg-white/60 text-sm font-bold" @click="moreAvatars = true">Más…</button>
          </div>
        </div>
        <div class="card space-y-4">
          <div><label class="label" for="name">¿Cómo te llamas?</label><input id="name" v-model="form.name" class="input" maxlength="40" placeholder="Tu nombre o apodo" /></div>
          <div>
            <label class="label" for="bio">Cuéntanos sobre ti</label>
            <textarea id="bio" v-model="form.bio" class="input min-h-28" maxlength="300" placeholder="Ej. Amo el café, los gatos y las películas de terror…"></textarea>
            <p class="hint text-right">{{ form.bio.length }}/300</p>
          </div>
          <div>
            <label class="label" for="bd">Tu cumpleaños</label>
            <input id="bd" v-model="form.birthday" type="date" class="input" />
            <p v-if="sign" class="chip anim-pop mt-2 bg-ink/5">{{ sign.icon }} ¡Eres {{ sign.name }}!</p>
          </div>
        </div>
      </section>

      <!-- PASO 2 -->
      <section v-else-if="step === 1" key="s1" class="card">
        <h2 class="mb-1 text-2xl font-bold">Tus gustos</h2>
        <p class="hint mb-5">Escribe y toca ＋ (o Enter). Mientras más pongas, más ideas tendrá quien te regale. Solo <strong>pasatiempos</strong> es obligatorio.</p>
        <div class="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
          <div v-for="f in shownFavs" :key="f.key" class="rounded-2xl border border-ink/10 bg-white p-4">
            <p class="label !text-base">{{ f.label }}<span v-if="f.key === 'hobbies'" class="text-ink/60"> *</span></p>
            <ChipInput v-model="form.favorites[f.key]" :placeholder="f.ph" :tone="f.tone" />
          </div>
        </div>
        <button v-if="!moreFavs" type="button" class="btn btn-sm mt-5" @click="moreFavs = true">Mostrar más ({{ FAV_FIELDS.length - 3 }} categorías opcionales)</button>
        <button v-else type="button" class="btn btn-sm btn-ghost mt-5" @click="moreFavs = false">Mostrar menos</button>
      </section>

      <!-- PASO 3 -->
      <section v-else-if="step === 2" key="s2" class="card">
        <h2 class="mb-1 text-2xl font-bold">Tu lista de deseos</h2>
        <p class="hint mb-4">Anota cosas que te encantaría recibir (mínimo 1). Puedes agregar el enlace de la tienda.</p>
        <WishlistEditor v-model="form.wishlist" />
      </section>

      <!-- PASO 4 -->
      <section v-else key="s3" class="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
        <div class="card space-y-4">
          <h2 class="text-2xl font-bold">Datos útiles <span class="text-base font-semibold text-ink/60">(opcional)</span></h2>
          <div><label class="label" for="sz">Tallas y medidas</label><textarea id="sz" v-model="form.sizes" class="input min-h-24" maxlength="200" placeholder="Ej. Camiseta M, zapatos 38…"></textarea></div>
          <div><label class="label" for="av">Cosas que prefieres evitar</label><textarea id="av" v-model="form.avoid" class="input min-h-24" maxlength="200" placeholder="Ej. Alergia a las nueces, no me gustan los perfumes…"></textarea></div>
        </div>
        <div class="card">
          <h2 class="mb-3 text-2xl font-bold">Revisión final</h2>
          <ul class="space-y-2">
            <li v-for="r in REQUIRED" :key="r.key" class="flex items-center gap-2 rounded-xl bg-white px-3 py-2 font-bold">
              <span class="text-xl">{{ r.ok(form) ? '' : '⬜' }}</span>{{ r.label.charAt(0).toUpperCase() + r.label.slice(1) }}
            </li>
          </ul>
          <p v-if="prog.complete" class="anim-pop mt-4 font-display text-xl font-semibold">¡Todo listo! </p>
        </div>
      </section>
    </Transition>

    <!-- Navegacion de pasos -->
    <div class="card mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <button class="btn" :disabled="step === 0" @click="step--">← Atrás</button>
      <p v-if="hint && step < steps.length - 1" class="text-center text-sm font-bold text-ink/70">Falta: {{ hint }}</p>
      <div class="flex flex-col gap-3 sm:flex-row">
        <button v-if="editing && step < steps.length - 1" class="btn btn-mint" :disabled="saving || !prog.complete" @click="save">Guardar</button>
        <button v-if="step < steps.length - 1" class="btn btn-primary" :disabled="!stepOk(step)" @click="next">Siguiente →</button>
        <button v-else class="btn btn-primary" :disabled="saving || !prog.complete" @click="save">{{ saving ? 'Guardando…' : 'Guardar mi perfil' }}</button>
      </div>
    </div>
    </div>
  </div>
</template>
