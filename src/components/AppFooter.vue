<script setup>
import { site } from '../config/site'
const a = site.author
</script>

<template>
  <footer class="relative z-10 w-full border-t border-ink/10 bg-white/70">
    <div class="flex flex-col items-center justify-between gap-3 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left lg:px-10">
      <div>
        <p class="font-display text-lg font-semibold">{{ site.appName }}</p>
        <p class="text-sm text-ink/70">Hecho por <strong>{{ a.name }}</strong><span v-if="a.role"> · {{ a.role }}</span></p>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-2 text-sm font-bold">
        <a v-if="a.email" :href="`mailto:${a.email}`" class="chip bg-ink/5 hover:bg-ink/10">{{ a.email }}</a>
        <a v-if="a.whatsapp" :href="`https://wa.me/${a.whatsapp}`" target="_blank" rel="noopener" class="chip bg-ink/5 hover:bg-ink/10">WhatsApp</a>
        <a v-if="a.instagram" :href="`https://instagram.com/${a.instagram}`" target="_blank" rel="noopener" class="chip bg-ink/5 hover:bg-ink/10">@{{ a.instagram }}</a>
        <a v-if="a.website" :href="a.website" target="_blank" rel="noopener" class="chip bg-ink/5 hover:bg-ink/10">Web</a>
        <span class="chip bg-ink/5">© {{ site.year }}</span>
      </div>
    </div>
  </footer>
</template>
