export const AVATARS = ['🦊', '🐼', '🐨', '🐯', '🦁', '🐸', '🐙', '🦄', '🐧', '🐰', '🐻', '🦉', '🐳', '🦋', '🎅', '🧝']

export const FAV_FIELDS = [
  { key: 'hobbies', label: 'Pasatiempos', emoji: '🎨', tone: 'bg-ink/5', ph: 'Ej. leer, bailar, jardinería…' },
  { key: 'characters', label: 'Personajes favoritos', emoji: '🦸', tone: 'bg-ink/5', ph: 'Ej. Stitch, Mario, Hermione…' },
  { key: 'movies', label: 'Películas y series', emoji: '🎬', tone: 'bg-ink/5', ph: 'Ej. Coco, Friends…' },
  { key: 'books', label: 'Libros', emoji: '📚', tone: 'bg-ink/5', ph: 'Ej. Harry Potter…' },
  { key: 'music', label: 'Música', emoji: '🎵', tone: 'bg-ink/5', ph: 'Ej. Taylor Swift, salsa…' },
  { key: 'foods', label: 'Comidas y dulces', emoji: '🍰', tone: 'bg-ink/5', ph: 'Ej. chocolate, café, sushi…' },
  { key: 'colors', label: 'Colores', emoji: '🌈', tone: 'bg-ink/5', ph: 'Ej. azul, verde menta…' },
]

export function emptyProfile() {
  return {
    name: '', photo: null, avatar: null, bio: '', birthday: '',
    favorites: Object.fromEntries(FAV_FIELDS.map((f) => [f.key, []])),
    wishlist: [], sizes: '', avoid: '', completed: false,
  }
}

// Normaliza lo que viene de Firestore para que siempre tenga todos los campos.
export function normalizeProfile(data = {}) {
  const base = emptyProfile()
  return {
    ...base, ...data,
    favorites: { ...base.favorites, ...(data.favorites || {}) },
    wishlist: Array.isArray(data.wishlist) ? data.wishlist : [],
  }
}

export const REQUIRED = [
  { key: 'name', label: 'tu nombre', ok: (p) => p.name.trim().length > 0 },
  { key: 'avatar', label: 'una foto o avatar', ok: (p) => !!(p.photo || p.avatar) },
  { key: 'bio', label: 'una descripción', ok: (p) => p.bio.trim().length > 0 },
  { key: 'birthday', label: 'tu cumpleaños', ok: (p) => !!p.birthday },
  { key: 'hobbies', label: 'al menos un pasatiempo', ok: (p) => p.favorites.hobbies.length > 0 },
  { key: 'wishlist', label: 'al menos un regalo deseado', ok: (p) => p.wishlist.length > 0 },
]

export function progress(p) {
  const done = REQUIRED.filter((r) => r.ok(p))
  return {
    pct: Math.round((done.length / REQUIRED.length) * 100),
    missing: REQUIRED.filter((r) => !r.ok(p)),
    complete: done.length === REQUIRED.length,
  }
}

const SIGNS = [
  ['Capricornio', '♑', 1, 19], ['Acuario', '♒', 2, 18], ['Piscis', '♓', 3, 20], ['Aries', '♈', 4, 19],
  ['Tauro', '♉', 5, 20], ['Géminis', '♊', 6, 20], ['Cáncer', '♋', 7, 22], ['Leo', '♌', 8, 22],
  ['Virgo', '♍', 9, 22], ['Libra', '♎', 10, 22], ['Escorpio', '♏', 11, 21], ['Sagitario', '♐', 12, 21],
]

export function zodiac(iso) {
  if (!iso) return null
  const [, m, d] = iso.split('-').map(Number)
  if (!m || !d) return null
  // si el dia pasa del limite del mes, es el signo siguiente
  const [name, icon, , lastDay] = SIGNS[m - 1]
  if (d <= lastDay) return { name, icon }
  const [n2, i2] = SIGNS[m % 12]
  return { name: n2, icon: i2 }
}

export function formatBirthday(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long' }).format(new Date(y, m - 1, d))
}

export function daysToBirthday(iso) {
  if (!iso) return null
  const [, m, d] = iso.split('-').map(Number)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let next = new Date(today.getFullYear(), m - 1, d)
  if (next < today) next = new Date(today.getFullYear() + 1, m - 1, d)
  return Math.round((next - today) / 86400000)
}

export function formatDate(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(y, m - 1, d))
}

// Reduce la foto a 320x320 (recorte centrado) y la devuelve como texto base64 (~25 KB).
export function resizeImage(file, size = 320) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const side = Math.min(img.width, img.height)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen')) }
    img.src = url
  })
}

export const GROUP_COLORS = {
  bubble: { bg: 'bg-bubble', deep: 'bg-bubble-deep', bar: 'border-l-bubble-deep' },
  mint: { bg: 'bg-mint', deep: 'bg-mint-deep', bar: 'border-l-mint-deep' },
}
export const GROUP_EMOJIS = ['🎄', '🎁', '⛄', '🦌', '🎅', '⭐', '🍪', '🔔', '🧦', '❄️']
