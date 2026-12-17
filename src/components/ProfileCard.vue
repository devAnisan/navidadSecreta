<script setup>
import { computed, ref } from 'vue'
import UserAvatar from './UserAvatar.vue'
import { FAV_FIELDS, daysToBirthday, formatBirthday, zodiac } from '../utils/profile'

const props = defineProps({ profile: { type: Object, required: true } })
const sign = computed(() => zodiac(props.profile.birthday))
const days = computed(() => daysToBirthday(props.profile.birthday))
const allFavs = computed(() => FAV_FIELDS.filter((f) => props.profile.favorites?.[f.key]?.length))
const showAll = ref(false)
const favs = computed(() => (showAll.value ? allFavs.value : allFavs.value.slice(0, 3)))
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-3">
    <!-- Quien es -->
    <section class="card anim-rise lg:col-span-1">
      <div class="flex flex-col items-center text-center">
        <UserAvatar :user="profile" size="h-28 w-28" text="text-6xl" />
        <h2 class="mt-3 text-3xl font-bold">{{ profile.name }}</h2>
        <p class="chip mt-1 bg-white/80">ID {{ profile.code }}</p>
        <p v-if="profile.bio" class="mt-4 whitespace-pre-line break-words text-lg">{{ profile.bio }}</p>
        <div class="mt-4 flex flex-wrap justify-center gap-2">
          <span v-if="profile.birthday" class="chip bg-ink/5">{{ formatBirthday(profile.birthday) }}</span>
          <span v-if="sign" class="chip bg-ink/5">{{ sign.icon }} {{ sign.name }}</span>
          <span v-if="days !== null" class="chip bg-ink/5">{{ days === 0 ? '¡Hoy es su cumple! ' : `Faltan ${days} días para su cumple` }}</span>
        </div>
      </div>
    </section>

    <div class="space-y-5 lg:col-span-2">
      <!-- Lista de deseos -->
      <section class="card anim-rise" style="--d: 80ms">
        <h3 class="mb-3 text-2xl font-bold">Lista de deseos</h3>
        <ul v-if="profile.wishlist.length" class="grid gap-2 sm:grid-cols-2">
          <li v-for="w in profile.wishlist" :key="w.id" class="rounded-2xl border border-ink/10 bg-white/80 px-4 py-3">
            <p class="break-words font-bold">{{ w.text }}</p>
            <a v-if="w.link" :href="w.link" target="_blank" rel="noopener" class="mt-1 inline-block text-sm font-bold underline">Ver enlace</a>
          </li>
        </ul>
        <p v-else class="text-ink/60">Aún no agregó regalos deseados.</p>
      </section>

      <!-- Gustos -->
      <section v-if="allFavs.length" class="card anim-rise" style="--d: 160ms">
        <h3 class="mb-3 text-2xl font-bold">Para inspirarte</h3>
        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="f in favs" :key="f.key">
            <p class="mb-1.5 font-display font-semibold">{{ f.label }}</p>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="c in profile.favorites[f.key]" :key="c" class="chip border border-ink/10" :class="f.tone">{{ c }}</span>
            </div>
          </div>
        </div>
        <button v-if="allFavs.length > 3" class="btn btn-sm mt-4" @click="showAll = !showAll">{{ showAll ? 'Mostrar menos' : `Mostrar más (${allFavs.length - 3})` }}</button>
      </section>

      <!-- Detalles utiles -->
      <section v-if="profile.sizes || profile.avoid" class="card anim-rise" style="--d: 240ms">
        <h3 class="mb-3 text-2xl font-bold">Datos útiles</h3>
        <div class="grid gap-3 sm:grid-cols-2">
          <div v-if="profile.sizes"><p class="font-display font-semibold">Tallas y medidas</p><p class="whitespace-pre-line break-words">{{ profile.sizes }}</p></div>
          <div v-if="profile.avoid"><p class="font-display font-semibold">Mejor evitar</p><p class="whitespace-pre-line break-words">{{ profile.avoid }}</p></div>
        </div>
      </section>
    </div>
  </div>
</template>
