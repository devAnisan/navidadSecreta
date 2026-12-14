import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  GoogleAuthProvider, createUserWithEmailAndPassword, onAuthStateChanged,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut,
} from 'firebase/auth'
import { auth, configOk } from '../firebase'
import { ensureProfile } from '../services/profiles'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const profile = ref(null)
  let initPromise = null
  const loads = new Map() // evita crear dos perfiles si login y listener corren a la vez

  function loadProfile(u) {
    if (!loads.has(u.uid)) {
      loads.set(u.uid, ensureProfile(u).then((p) => {
        user.value = u
        profile.value = p
        return p
      }).catch((e) => { loads.delete(u.uid); throw e }))
    }
    return loads.get(u.uid)
  }

  function init() {
    if (initPromise) return initPromise
    initPromise = new Promise((resolve) => {
      if (!configOk) return resolve()
      onAuthStateChanged(auth, async (u) => {
        try {
          if (u) await loadProfile(u)
          else { user.value = null; profile.value = null; loads.clear() }
        } catch (e) { console.error(e) }
        resolve()
      })
    })
    return initPromise
  }

  async function login(email, password) {
    const { user: u } = await signInWithEmailAndPassword(auth, email, password)
    await loadProfile(u)
  }
  async function register(email, password) {
    const { user: u } = await createUserWithEmailAndPassword(auth, email, password)
    await loadProfile(u)
  }
  async function google() {
    const { user: u } = await signInWithPopup(auth, new GoogleAuthProvider())
    await loadProfile(u)
  }
  const resetPassword = (email) => sendPasswordResetEmail(auth, email)
  async function logout() {
    await signOut(auth)
    user.value = null; profile.value = null; loads.clear()
  }

  return { user, profile, init, login, register, google, resetPassword, logout }
})

export function friendlyAuthError(e) {
  const map = {
    'auth/invalid-credential': 'El correo o la contraseña no coinciden.',
    'auth/wrong-password': 'La contraseña no es correcta.',
    'auth/user-not-found': 'No encontramos una cuenta con ese correo.',
    'auth/email-already-in-use': 'Ese correo ya tiene cuenta. Prueba con "Entrar".',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    'auth/invalid-email': 'Ese correo no parece válido.',
    'auth/too-many-requests': 'Demasiados intentos. Espera un momento e inténtalo otra vez.',
    'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.',
    'auth/network-request-failed': 'Parece que no hay internet. Revisa tu conexión.',
    'auth/operation-not-allowed': 'Este método de acceso no está activado en Firebase.',
  }
  console.error(e)
  if (map[e?.code]) return map[e.code]
  if (e?.code === 'permission-denied') return 'Firestore rechazó el permiso: faltan publicar las reglas (firestore.rules).'
  if (e?.code === 'unavailable' || e?.code === 'not-found') return 'No se encontró la base Firestore: créala en la consola de Firebase.'
  return 'Algo salió mal (' + (e?.code || e?.message) + ').'
}
