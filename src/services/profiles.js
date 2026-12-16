import { collection, doc, getDoc, runTransaction, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { emptyProfile, normalizeProfile, progress } from '../utils/profile'

// Sin 0/O/1/I/L para que nadie se confunda al dictar o escribir su ID.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

function randomCode() {
  const buf = new Uint32Array(5)
  crypto.getRandomValues(buf)
  return Array.from(buf, (n) => ALPHABET[n % ALPHABET.length]).join('')
}

export const cleanCode = (s) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5)

/** Crea el perfil con un ID unico de 5 caracteres (si no existe). La unicidad la garantiza la transaccion + las reglas. */
export async function ensureProfile(user) {
  const uref = doc(db, 'users', user.uid)
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = randomCode()
    const cref = doc(db, 'ids', code)
    const result = await runTransaction(db, async (tx) => {
      const snap = await tx.get(uref)
      if (snap.exists()) return { data: snap.data() }
      if ((await tx.get(cref)).exists()) return { collision: true }
      const base = { ...emptyProfile(), name: user.displayName || '', code }
      tx.set(cref, { uid: user.uid })
      tx.set(uref, { ...base, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
      return { data: base }
    })
    if (!result.collision) return normalizeProfile(result.data)
  }
  throw new Error('No se pudo generar un ID unico, intenta de nuevo')
}

/** Perfil asistido: lo crea un familiar para alguien sin cuenta (ej. abuelos). */
export async function createManagedProfile(managerUid, name) {
  const uid = doc(collection(db, 'users')).id
  const uref = doc(db, 'users', uid)
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = randomCode()
    const cref = doc(db, 'ids', code)
    const result = await runTransaction(db, async (tx) => {
      if ((await tx.get(cref)).exists()) return { collision: true }
      const base = { ...emptyProfile(), name: name.trim(), code, managedBy: managerUid }
      tx.set(cref, { uid })
      tx.set(uref, { ...base, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
      return { base }
    })
    if (!result.collision) return { uid, ...normalizeProfile(result.base) }
  }
  throw new Error('No se pudo generar un ID unico, intenta de nuevo')
}

const cache = new Map()

/** `assist` = { gid, name } cuando lo guarda un encargado designado por el anfitrion del grupo. */
export async function saveProfile(uid, form, assist = null) {
  const data = {
    name: form.name.trim(), photo: form.photo || null, avatar: form.avatar || null,
    bio: form.bio.trim(), birthday: form.birthday || '', favorites: form.favorites,
    wishlist: form.wishlist, sizes: form.sizes.trim(), avoid: form.avoid.trim(),
    completed: progress(form).complete, updatedAt: serverTimestamp(),
  }
  const write = assist ? { ...data, assistGid: assist.gid, assistedByName: assist.name } : data
  await updateDoc(doc(db, 'users', uid), write)
  cache.delete(uid)
  return data
}

export async function fetchProfile(uid, force = false) {
  if (!force && cache.has(uid)) return cache.get(uid)
  const snap = await getDoc(doc(db, 'users', uid))
  const p = snap.exists() ? { uid, ...normalizeProfile(snap.data()) } : null
  if (p) cache.set(uid, p)
  return p
}

/** Busca por ID de 5 caracteres. Devuelve el perfil o null. */
export async function findByCode(code) {
  const snap = await getDoc(doc(db, 'ids', cleanCode(code)))
  if (!snap.exists()) return null
  return fetchProfile(snap.data().uid, true)
}
