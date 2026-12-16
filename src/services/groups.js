import {
  addDoc, arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, getDoc, getDocs,
  onSnapshot, query, serverTimestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'
import { drawAssignments } from '../utils/draw'

export function createGroup(uid, f) {
  return addDoc(collection(db, 'groups'), {
    name: f.name.trim(), description: f.description.trim(), emoji: f.emoji, color: f.color,
    budget: f.hasBudget && f.budget ? Number(f.budget) : null, currency: f.currency,
    exchangeDate: f.exchangeDate || '', place: f.place.trim(), notes: f.notes.trim(),
    hostUid: uid, memberIds: [uid], status: 'open', createdAt: serverTimestamp(),
  })
}

export function watchMyGroups(uid, cb, onError) {
  return onSnapshot(query(collection(db, 'groups'), where('memberIds', 'array-contains', uid)), (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    list.sort((a, b) => (b.createdAt?.seconds ?? 9e9) - (a.createdAt?.seconds ?? 9e9))
    cb(list)
  }, onError)
}

export function watchGroup(id, cb, onError) {
  return onSnapshot(doc(db, 'groups', id), (d) => cb(d.exists() ? { id: d.id, ...d.data() } : null), onError)
}

export const addMember = (gid, uid) => updateDoc(doc(db, 'groups', gid), { memberIds: arrayUnion(uid) })
export const removeMember = (gid, uid) =>
  updateDoc(doc(db, 'groups', gid), { memberIds: arrayRemove(uid), [`helpers.${uid}`]: deleteField() })

/** Encargado de completar el perfil de un miembro (solo anfitrion, solo antes del sorteo). helperUid vacio = quitar. */
export const setHelper = (gid, memberUid, helperUid) =>
  updateDoc(doc(db, 'groups', gid), { [`helpers.${memberUid}`]: helperUid || deleteField() })

/** ¿Puede `me` editar el perfil de `memberUid` como encargado en este grupo? */
export async function canHelp(gid, memberUid, me) {
  const snap = await getDoc(doc(db, 'groups', gid))
  if (!snap.exists()) return false
  const g = snap.data()
  return g.status === 'open' && g.memberIds.includes(memberUid) && g.memberIds.includes(me) && g.helpers?.[memberUid] === me
}

/** Hace el sorteo en el navegador del anfitrion y guarda una asignacion privada por persona. */
export async function runDraw(group) {
  const map = drawAssignments(group.memberIds)
  const batch = writeBatch(db)
  for (const [giver, receiver] of Object.entries(map)) {
    batch.set(doc(db, 'groups', group.id, 'assignments', giver), { receiverUid: receiver })
  }
  batch.update(doc(db, 'groups', group.id), { status: 'drawn', drawnAt: serverTimestamp() })
  await batch.commit()
}

async function clearAssignments(group) {
  const batch = writeBatch(db)
  for (const uid of group.memberIds) batch.delete(doc(db, 'groups', group.id, 'assignments', uid))
  await batch.commit()
}

export async function resetDraw(group) {
  await clearAssignments(group)
  await updateDoc(doc(db, 'groups', group.id), { status: 'open', drawnAt: null })
}

export async function deleteGroup(group) {
  await clearAssignments(group)
  await deleteDoc(doc(db, 'groups', group.id))
}

export async function getMyAssignment(gid, uid) {
  const snap = await getDoc(doc(db, 'groups', gid, 'assignments', uid))
  return snap.exists() ? snap.data().receiverUid : null
}
