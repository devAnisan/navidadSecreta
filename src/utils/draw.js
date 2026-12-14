// Numero aleatorio criptografico en [0, n)
function randInt(n) {
  const max = Math.floor(0x100000000 / n) * n
  const buf = new Uint32Array(1)
  do { crypto.getRandomValues(buf) } while (buf[0] >= max)
  return buf[0] % n
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Sorteo "desordenamiento": cada persona regala a exactamente una y recibe de exactamente una,
 * y nadie se toca a si misma. Se baraja hasta que no haya ningun punto fijo (muestreo uniforme).
 * Devuelve { giverUid: receiverUid }.
 */
export function drawAssignments(uids) {
  if (uids.length < 3) throw new Error('Se necesitan al menos 3 personas')
  let receivers
  do { receivers = shuffle(uids) } while (receivers.some((r, i) => r === uids[i]))
  return Object.fromEntries(uids.map((u, i) => [u, receivers[i]]))
}
