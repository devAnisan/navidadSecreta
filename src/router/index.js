import { createRouter, createWebHistory } from 'vue-router'
import { configOk } from '../firebase'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'auth', component: () => import('../views/AuthView.vue'), meta: { guest: true } },
    { path: '/inicio', name: 'home', component: () => import('../views/DashboardView.vue'), meta: { auth: true, complete: true } },
    { path: '/perfil', name: 'profile', component: () => import('../views/ProfileEditView.vue'), meta: { auth: true } },
    { path: '/perfil/asistido/:uid', name: 'profile-managed', component: () => import('../views/ProfileEditView.vue'), meta: { auth: true, complete: true } },
    { path: '/persona/:uid', name: 'person', component: () => import('../views/PersonView.vue'), meta: { auth: true, complete: true } },
    { path: '/grupos/nuevo', name: 'group-new', component: () => import('../views/GroupNewView.vue'), meta: { auth: true, complete: true } },
    { path: '/grupos/:id', name: 'group', component: () => import('../views/GroupView.vue'), meta: { auth: true, complete: true } },
    { path: '/configuracion', name: 'setup', component: () => import('../views/SetupView.vue') },
    { path: '/:pathMatch(.*)*', name: 'notfound', component: () => import('../views/NotFoundView.vue') },
  ],
})

router.beforeEach(async (to) => {
  if (!configOk) return to.name === 'setup' ? true : { name: 'setup' }
  const a = useAuthStore()
  await a.init()
  if (to.meta.auth && !a.user) return { name: 'auth' }
  if (to.meta.guest && a.user) return { name: a.profile?.completed ? 'home' : 'profile' }
  if (to.meta.complete && !a.profile?.completed) return { name: 'profile' }
})

export default router
