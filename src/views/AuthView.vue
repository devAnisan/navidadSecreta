<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { friendlyAuthError, useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()
const mode = ref('login')
const email = ref('')
const password = ref('')
const busy = ref(false)
const error = ref('')

function setMode(m) { mode.value = m; error.value = '' }

const steps = [
  { t: 'Crea tu perfil', d: 'Cuéntanos tus gustos y tu lista de deseos.', c: 'bg-ink/5' },
  { t: 'Únete a un grupo', d: 'Pásale tu ID de 5 letras a quien organiza.', c: 'bg-ink/5' },
  { t: 'Sorteo al azar', d: 'Descubre a quién le toca recibir tu regalo.', c: 'bg-ink/5' },
]

async function run(fn) {
  error.value = ''; busy.value = true
  try {
    await fn()
    router.push({ name: auth.profile?.completed ? 'home' : 'profile' })
  } catch (e) { error.value = friendlyAuthError(e) } finally { busy.value = false }
}
const submit = () => run(() => (mode.value === 'login' ? auth.login(email.value.trim(), password.value) : auth.register(email.value.trim(), password.value)))

async function forgot() {
  if (!email.value.trim()) { error.value = 'Escribe tu correo arriba y vuelve a tocar "Olvidé mi contraseña".'; return }
  try { await auth.resetPassword(email.value.trim()); toast.ok('Te enviamos un correo para crear una nueva contraseña.') }
  catch (e) { error.value = friendlyAuthError(e) }
}
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
    <section class="card anim-pop">
      <h1 class="mt-2 text-4xl font-bold leading-tight sm:text-5xl">¡Organiza tu amigo secreto sin enredos!</h1>
      <p class="mt-3 text-lg">Cada quien arma su perfil con sus gustos y deseos, y el sorteo se hace solo, al azar y en secreto.</p>
      <div class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3">
        <div v-for="(s, i) in steps" :key="s.t" class="anim-rise flex items-center gap-3 rounded-2xl border border-ink/10 p-3" :class="s.c" :style="{ '--d': 150 + i * 120 + 'ms' }">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink bg-white font-display text-lg font-bold">{{ i + 1 }}</span>
          <div><p class="font-display text-lg font-semibold">{{ s.t }}</p><p class="text-ink/80">{{ s.d }}</p></div>
        </div>
      </div>
    </section>

    <section class="card anim-pop" style="--d: 120ms">
      <!-- Pestañas con indicador deslizante -->
      <div class="relative mb-5 grid grid-cols-2 rounded-xl bg-ink/[0.05] p-1" role="tablist">
        <span class="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(.3,1.3,.5,1)]" :class="mode === 'register' && 'translate-x-full'"></span>
        <button role="tab" :aria-selected="mode === 'login'" class="relative z-10 rounded-lg py-2.5 font-display font-semibold transition-colors duration-300" :class="mode === 'login' ? 'text-ink' : 'text-ink/50'" @click="setMode('login')">Entrar</button>
        <button role="tab" :aria-selected="mode === 'register'" class="relative z-10 rounded-lg py-2.5 font-display font-semibold transition-colors duration-300" :class="mode === 'register' ? 'text-ink' : 'text-ink/50'" @click="setMode('register')">Crear cuenta</button>
      </div>

      <div class="relative mb-4 min-h-8">
        <Transition name="swap" mode="out-in">
          <h2 :key="mode" class="text-2xl font-bold">{{ mode === 'login' ? '¡Qué bueno verte de nuevo!' : '¡Bienvenid@! Empecemos' }}</h2>
        </Transition>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <div>
          <label class="label" for="email">Tu correo</label>
          <input id="email" v-model="email" type="email" class="input" placeholder="nombre@correo.com" autocomplete="email" required />
        </div>
        <div>
          <label class="label" for="pw">Contraseña</label>
          <input id="pw" v-model="password" type="password" class="input" :placeholder="mode === 'register' ? 'Mínimo 6 caracteres' : 'Tu contraseña'" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" minlength="6" required />
          <!-- consejo que se despliega suavemente al crear cuenta -->
          <div class="collapse-box" :class="mode === 'register' && 'open'"><div><p class="hint pt-1">Usa al menos 6 caracteres. Luego te pediremos completar tu perfil.</p></div></div>
        </div>
        <Transition name="swap"><p v-if="error" class="rounded-xl border border-bubble-deep/30 bg-bubble/30 px-4 py-3 font-semibold">{{ error }}</p></Transition>
        <button class="btn btn-primary w-full overflow-hidden" :disabled="busy">
          <Transition name="swap" mode="out-in"><span :key="busy ? 'b' : mode">{{ busy ? 'Un momento…' : mode === 'login' ? 'Entrar' : 'Crear mi cuenta' }}</span></Transition>
        </button>
        <div class="collapse-box" :class="mode === 'login' && 'open'"><div><button type="button" class="block w-full pt-1 text-center text-sm font-semibold underline decoration-dotted" :tabindex="mode === 'login' ? 0 : -1" @click="forgot">Olvidé mi contraseña</button></div></div>
      </form>

      <div class="my-4 flex items-center gap-3 text-sm font-bold text-ink/50"><span class="h-0.5 flex-1 bg-ink/10"></span>o<span class="h-0.5 flex-1 bg-ink/10"></span></div>
      <button class="btn w-full" :disabled="busy" @click="run(auth.google)">Continuar con Google</button>
    </section>
  </div>
</template>
