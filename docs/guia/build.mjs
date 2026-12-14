// Genera docs/guia/guia.html (se convierte a PDF con Chrome). Uso: node docs/guia/build.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const URL_APP = 'navidadsecreta-9d952.web.app'

const C = { red: '#d6455d', pink: '#f2a0ad', blush: '#fde3e8', green: '#2f8f63', mint: '#cdeedd', gold: '#ffc94d', ink: '#3b2530', cream: '#fff8f4', skin: '#f6d3b3', white: '#ffffff' }

/* ---------- piezas dibujadas ---------- */
const star = (x, y, s = 1, f = C.gold) => `<polygon transform="translate(${x} ${y}) scale(${s})" fill="${f}" points="0,-12 3.5,-4 12,-3.5 5.5,2.5 7.5,11 0,6.5 -7.5,11 -5.5,2.5 -12,-3.5 -3.5,-4"/>`
const flake = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#9fd3e8" stroke-width="2.5" stroke-linecap="round"><path d="M0-10V10M-9-5L9 5M-9 5L9-5"/></g>`

function gift(w = 170) {
  return `<svg viewBox="0 0 140 140" width="${w}">
  <ellipse cx="70" cy="130" rx="46" ry="6" fill="#0001"/>
  <rect x="22" y="58" width="96" height="68" rx="10" fill="${C.red}"/>
  <rect x="14" y="42" width="112" height="24" rx="8" fill="#e8657a"/>
  <rect x="62" y="42" width="16" height="84" fill="${C.gold}"/>
  <path d="M70 42C52 14 28 22 40 38C48 46 64 44 70 42Z" fill="${C.gold}" stroke="#e0a82e" stroke-width="2"/>
  <path d="M70 42C88 14 112 22 100 38C92 46 76 44 70 42Z" fill="${C.gold}" stroke="#e0a82e" stroke-width="2"/>
  <circle cx="48" cy="86" r="5" fill="${C.ink}"/><circle cx="92" cy="86" r="5" fill="${C.ink}"/>
  <circle cx="49.5" cy="84.5" r="1.6" fill="#fff"/><circle cx="93.5" cy="84.5" r="1.6" fill="#fff"/>
  <path d="M56 100Q70 114 84 100" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="36" cy="98" r="6" fill="${C.pink}" opacity=".7"/><circle cx="104" cy="98" r="6" fill="${C.pink}" opacity=".7"/>
</svg>`
}

const hat = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-26 0Q-22-34 6-42Q-4-26 26 0Z" fill="${C.red}"/><rect x="-30" y="-4" width="60" height="12" rx="6" fill="#fff"/><circle cx="8" cy="-44" r="7" fill="#fff"/></g>`

function person(kind = 'kid', w = 120) {
  const skin = C.skin
  const hair = kind === 'grandma' ? '#cfcfd6' : kind === 'helper' ? '#6b4423' : '#3b2530'
  const body = kind === 'grandma' ? C.green : kind === 'helper' ? C.red : '#5aa9d6'
  const extra =
    kind === 'grandma'
      ? `<circle cx="60" cy="22" r="12" fill="${hair}"/>
         <g fill="none" stroke="${C.ink}" stroke-width="2.5"><circle cx="48" cy="52" r="9"/><circle cx="72" cy="52" r="9"/><path d="M57 52H63"/></g>`
      : kind === 'helper'
        ? `<path d="M34 46Q36 20 60 20Q84 20 86 46Q70 34 34 46Z" fill="${hair}"/>`
        : `<path d="M32 50Q30 18 60 18Q90 18 88 50Q76 32 32 50Z" fill="${hair}"/>`
  return `<svg viewBox="0 0 120 150" width="${w}">
  <path d="M18 150Q18 104 60 104Q102 104 102 150Z" fill="${body}"/>
  <rect x="52" y="92" width="16" height="16" fill="${skin}"/>
  <circle cx="60" cy="56" r="30" fill="${skin}"/>
  ${extra}
  ${kind === 'grandma' ? '' : `<circle cx="49" cy="54" r="3.6" fill="${C.ink}"/><circle cx="71" cy="54" r="3.6" fill="${C.ink}"/>`}
  ${kind === 'grandma' ? `<circle cx="48" cy="52" r="2.6" fill="${C.ink}"/><circle cx="72" cy="52" r="2.6" fill="${C.ink}"/>` : ''}
  <path d="M48 68Q60 80 72 68" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="40" cy="66" r="5" fill="${C.pink}" opacity=".6"/><circle cx="80" cy="66" r="5" fill="${C.pink}" opacity=".6"/>
  ${hat(60, 28, 0.8)}
</svg>`
}

/* telefono con pantalla; "inner" se dibuja en un lienzo de 144 x 268 */
const phone = (inner, w = 150) => `<svg viewBox="0 0 160 300" width="${w}">
  <rect x="2" y="2" width="156" height="296" rx="26" fill="${C.ink}"/>
  <rect x="8" y="14" width="144" height="272" rx="18" fill="${C.cream}"/>
  <rect x="58" y="6" width="44" height="6" rx="3" fill="#6a5560"/>
  <g transform="translate(8 14)">${inner}</g>
</svg>`

const hdr = (t = 'Navidad Secreta') => `<rect width="144" height="30" fill="${C.blush}"/><text x="72" y="20" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="13" fill="${C.ink}">${t}</text>`
const btn = (x, y, w, label, fill = C.red, color = '#fff', stroke = 'none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="30" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + 19.5}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="11" fill="${color}">${label}</text>`
const field = (x, y, w, label, filled = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="26" rx="8" fill="#fff" stroke="#c9b9bf" stroke-width="1.5"/><text x="${x + 8}" y="${y + 17}" font-family="Nunito" font-size="10" fill="${filled ? C.ink : '#a8979e'}">${label}</text>`
const lbl = (x, y, t) => `<text x="${x}" y="${y}" font-family="Fredoka" font-weight="600" font-size="9.5" fill="${C.ink}">${t}</text>`
const ring = (x, y, w, h) => `<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="14" fill="none" stroke="${C.gold}" stroke-width="4" stroke-dasharray="7 5"/>`
const gLogo = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="12" fill="#4285f4">G</text>`

/* ---------- pantallas de telefono ---------- */
const scrAuth = (hl) => phone(`${hdr()}
  <rect x="14" y="42" width="116" height="26" rx="9" fill="#f0e6e9"/>
  <rect x="17" y="45" width="55" height="20" rx="7" fill="#fff"/>
  <text x="44" y="59" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="9.5" fill="${C.ink}">Entrar</text>
  <text x="101" y="59" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="9.5" fill="#8c7a82">Crear cuenta</text>
  ${lbl(14, 88, 'Tu correo')}${field(14, 94, 116, 'nombre@correo.com')}
  ${lbl(14, 138, 'Contraseña')}${field(14, 144, 116, 'Tu contraseña')}
  ${btn(14, 184, 116, 'Entrar')}
  <line x1="14" y1="232" x2="56" y2="232" stroke="#ddd" stroke-width="2"/><text x="72" y="236" text-anchor="middle" font-family="Nunito" font-size="10" fill="#999">o</text><line x1="88" y1="232" x2="130" y2="232" stroke="#ddd" stroke-width="2"/>
  ${btn(14, 242, 116, 'Continuar con Google', '#fff', C.ink, C.ink)}
  ${hl === 'google' ? ring(14, 242, 116, 30) : ''}`)

const scrRegister = (hl) => phone(`${hdr()}
  <rect x="14" y="42" width="116" height="26" rx="9" fill="#f0e6e9"/>
  <rect x="72" y="45" width="55" height="20" rx="7" fill="#fff"/>
  <text x="44" y="59" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="9.5" fill="#8c7a82">Entrar</text>
  <text x="100" y="59" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="9" fill="${C.ink}">Crear cuenta</text>
  ${lbl(14, 88, 'Tu correo')}${field(14, 94, 116, hl === 'mail' ? 'abuela@correo.com' : 'nombre@correo.com', hl === 'mail')}
  ${lbl(14, 138, 'Contraseña')}${field(14, 144, 116, hl === 'pass' ? '••••••••' : 'Mínimo 6 caracteres', hl === 'pass')}
  ${btn(14, 190, 116, 'Crear mi cuenta')}
  ${hl === 'tab' ? ring(72, 45, 55, 20) : ''}${hl === 'mail' ? ring(14, 94, 116, 26) : ''}${hl === 'pass' ? ring(14, 144, 116, 26) : ''}${hl === 'go' ? ring(14, 190, 116, 30) : ''}`)

const scrGoogleList = phone(`<rect width="144" height="268" fill="#fff"/>
  <text x="72" y="40" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="#4285f4">G</text>
  <text x="72" y="62" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="12" fill="${C.ink}">Elige una cuenta</text>
  <g>${[0, 1].map((i) => `<g transform="translate(0 ${84 + i * 58})"><rect x="12" y="0" width="120" height="48" rx="10" fill="#fff" stroke="${i === 0 ? C.gold : '#ddd'}" stroke-width="${i === 0 ? 3.5 : 1.5}"/><circle cx="36" cy="24" r="14" fill="${i ? C.green : C.pink}"/><text x="36" y="29" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="#fff">${i ? 'M' : 'A'}</text><rect x="58" y="14" width="56" height="7" rx="3.5" fill="#ccc"/><rect x="58" y="27" width="40" height="6" rx="3" fill="#e2e2e2"/></g>`).join('')}</g>`)

const scrWelcome = phone(`${hdr()}
  <g transform="translate(72 108) scale(.95)"><g transform="translate(-70 -70)">${gift(140).replace(/<svg[^>]*>|<\/svg>/g, '')}</g></g>
  <text x="72" y="178" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="${C.ink}">¡Bienvenid@!</text>
  <text x="72" y="196" text-anchor="middle" font-family="Nunito" font-size="10" fill="#7a6870">Ahora completa tu perfil</text>
  ${star(30, 60, 1)}${star(116, 80, 0.8)}${star(24, 150, 0.7)}${star(120, 150, 1)}`)

const scrStep = (active, content) => phone(`${hdr()}
  <rect x="12" y="38" width="120" height="8" rx="4" fill="#eadde1"/><rect x="12" y="38" width="${30 * active}" height="8" rx="4" fill="${C.green}"/>
  ${[0, 1, 2, 3].map((i) => `<circle cx="${27 + i * 30}" cy="66" r="10" fill="${i < active ? C.green : '#fff'}" stroke="${i === active - 1 ? C.red : '#c9b9bf'}" stroke-width="2"/><text x="${27 + i * 30}" y="70" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="10" fill="${i < active ? '#fff' : C.ink}">${i + 1}</text>`).join('')}
  ${content}`)

const scrAbout = scrStep(1, `
  <circle cx="72" cy="118" r="26" fill="${C.skin}"/><circle cx="62" cy="114" r="3" fill="${C.ink}"/><circle cx="82" cy="114" r="3" fill="${C.ink}"/><path d="M63 126Q72 134 81 126" fill="none" stroke="${C.ink}" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="106" cy="138" r="11" fill="${C.red}"/><text x="106" y="143" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="#fff">+</text>
  ${field(12, 156, 120, 'Tu nombre', true)}${field(12, 188, 120, 'Cuéntanos sobre ti')}${field(12, 220, 120, 'Tu cumpleaños')}`)
const scrLikes = scrStep(2, `
  ${lbl(12, 98, 'Pasatiempos')}${field(12, 104, 92, 'Ej. leer, bailar')}<rect x="108" y="104" width="24" height="26" rx="8" fill="${C.green}"/><text x="120" y="122" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="#fff">+</text>
  <g font-family="Nunito" font-weight="700" font-size="9.5" fill="${C.ink}"><rect x="12" y="140" width="46" height="20" rx="10" fill="${C.blush}"/><text x="35" y="154" text-anchor="middle">tejer</text><rect x="64" y="140" width="40" height="20" rx="10" fill="${C.mint}"/><text x="84" y="154" text-anchor="middle">café</text><rect x="12" y="166" width="58" height="20" rx="10" fill="${C.blush}"/><text x="41" y="180" text-anchor="middle">jardín</text></g>
  ${lbl(12, 214, 'Películas y series')}${field(12, 220, 120, 'Ej. Coco, Friends')}`)
const scrWishes = scrStep(3, `
  ${lbl(12, 98, 'Tu lista de deseos')}${field(12, 104, 92, 'Ej. unas pantuflas')}<rect x="108" y="104" width="24" height="26" rx="8" fill="${C.red}"/><text x="120" y="122" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="#fff">+</text>
  ${[0, 1, 2].map((i) => `<g transform="translate(0 ${142 + i * 38})"><rect x="12" y="0" width="120" height="30" rx="9" fill="${C.blush}"/><rect x="20" y="8" width="14" height="14" rx="3" fill="${C.red}"/><rect x="26" y="8" width="2.5" height="14" fill="${C.gold}"/><rect x="20" y="13" width="14" height="2.5" fill="${C.gold}"/><rect x="42" y="11" width="${[70, 56, 64][i]}" height="8" rx="4" fill="#c9a9b1"/></g>`).join('')}`)
const scrDetails = scrStep(4, `
  ${lbl(12, 98, 'Tallas y medidas')}${field(12, 104, 120, 'Ej. camiseta M')}
  ${lbl(12, 150, 'Prefiero evitar')}${field(12, 156, 120, 'Ej. alergia a nueces')}
  ${btn(12, 204, 120, 'Guardar mi perfil', C.green)}${ring(12, 204, 120, 30)}`)

const scrHome = phone(`${hdr()}
  <rect x="12" y="40" width="120" height="132" rx="12" fill="${C.blush}"/>
  <circle cx="34" cy="64" r="14" fill="${C.skin}"/><text x="60" y="62" font-family="Nunito" font-size="8.5" fill="#7a6870">¡Hola!</text><text x="60" y="75" font-family="Fredoka" font-weight="700" font-size="11" fill="${C.ink}">Abuela Rosa</text>
  <rect x="20" y="88" width="104" height="52" rx="9" fill="#fff" stroke="${C.red}" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="72" y="103" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="8.5" fill="${C.ink}">Tu ID para los grupos</text>
  <text x="72" y="130" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" letter-spacing="3" fill="${C.red}">AB3K9</text>
  ${btn(20, 146, 49, 'Copiar', '#fff', C.ink, C.ink).replace('height="30"', 'height="20"').replace('rx="10"', 'rx="7"').replace('y="165.5"', 'y="159.5"').replace('font-size="11"', 'font-size="8.5"')}
  ${btn(75, 146, 49, 'Compartir', C.green).replace('height="30"', 'height="20"').replace('rx="10"', 'rx="7"').replace('y="165.5"', 'y="159.5"').replace('font-size="11"', 'font-size="8.5"')}
  ${ring(20, 88, 104, 52)}`)

const scrShare = phone(`<rect width="144" height="268" fill="#e9f3ec"/><rect width="144" height="30" fill="${C.green}"/><text x="72" y="20" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="12" fill="#fff">Familia</text>
  <path d="M16 56h70a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8V64a8 8 0 0 1 8-8z" fill="#fff"/><text x="16" y="72" font-family="Nunito" font-size="9" fill="${C.ink}">¿Quién organiza el</text><text x="16" y="84" font-family="Nunito" font-size="9" fill="${C.ink}">amigo secreto?</text>
  <path d="M50 118h78a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8H50a8 8 0 0 1-8-8v-36a8 8 0 0 1 8-8z" fill="#c8ecd2"/>
  <text x="50" y="134" font-family="Nunito" font-size="9" fill="${C.ink}">Mi ID en Navidad</text><text x="50" y="146" font-family="Nunito" font-size="9" fill="${C.ink}">Secreta es</text>
  <text x="50" y="164" font-family="Fredoka" font-weight="700" font-size="15" letter-spacing="2" fill="${C.red}">AB3K9</text>
  ${ring(44, 150, 84, 20)}`)

const scrGroup = phone(`${hdr()}
  <rect x="12" y="40" width="120" height="44" rx="10" fill="#fff" stroke="#e3d6da"/><text x="22" y="58" font-family="Fredoka" font-weight="700" font-size="11" fill="${C.ink}">Amigo secreto</text><text x="22" y="72" font-family="Nunito" font-size="8.5" fill="#7a6870">3 participantes</text>
  <rect x="12" y="96" width="120" height="26" rx="8" fill="#fff" stroke="#c9b9bf" stroke-width="1.5"/><text x="20" y="113" font-family="Fredoka" font-weight="700" font-size="12" letter-spacing="3" fill="${C.ink}">AB3K9</text>
  ${btn(12, 130, 120, 'Buscar', '#bfdcff', C.ink).replace('height="30"', 'height="22"')}
  <rect x="12" y="164" width="120" height="62" rx="12" fill="#fff" stroke="${C.green}" stroke-width="2"/>
  <circle cx="36" cy="187" r="14" fill="${C.skin}"/><text x="60" y="185" font-family="Fredoka" font-weight="700" font-size="11" fill="${C.ink}">Abuela Rosa</text><text x="60" y="198" font-family="Nunito" font-size="8.5" fill="#7a6870">¿Es la persona?</text>
  ${btn(22, 202, 100, '¡Sí, agregar!', C.green).replace('height="30"', 'height="18"').replace('rx="10"', 'rx="7"').replace('y="221.5"', 'y="214"')}`)

const scrAssist1 = phone(`${hdr()}
  <text x="14" y="52" font-family="Fredoka" font-weight="700" font-size="11" fill="${C.ink}">Panel del anfitrión</text>
  ${btn(12, 62, 120, 'Hacer el sorteo', C.red)}
  ${btn(12, 102, 120, 'Agregar a alguien sin cuenta', '#fff', C.ink, C.ink).replace('font-size="11"', 'font-size="8.8"')}${ring(12, 102, 120, 30)}`)
const scrAssist = phone(`${hdr()}
  <text x="14" y="52" font-family="Fredoka" font-weight="700" font-size="11" fill="${C.ink}">Panel del anfitrión</text>
  ${btn(12, 62, 120, 'Agregar a alguien sin cuenta', '#fff', C.ink, C.ink).replace('font-size="11"', 'font-size="8.8"')}
  ${field(12, 106, 120, 'Abuela Rosa', true)}
  ${btn(12, 142, 120, 'Crear y completar su perfil', C.red).replace('font-size="11"', 'font-size="8.8"')}${ring(12, 142, 120, 30)}`)

const scrReveal = phone(`${hdr()}
  <text x="72" y="56" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="12" fill="${C.ink}">Personas que administras</text>
  <rect x="12" y="70" width="120" height="56" rx="10" fill="#fff" stroke="#e3d6da"/><circle cx="32" cy="90" r="12" fill="${C.skin}"/><text x="52" y="94" font-family="Fredoka" font-weight="700" font-size="11" fill="${C.ink}">Abuela Rosa</text>
  ${btn(22, 98, 100, 'Ver a quién le toca', '#fff', C.ink, C.ink).replace('height="30"', 'height="22"').replace('font-size="11"', 'font-size="9"')}${ring(22, 98, 100, 22)}
  <g transform="translate(72 190) scale(.55)"><g transform="translate(-70 -70)">${gift(140).replace(/<svg[^>]*>|<\/svg>/g, '')}</g></g>`)

/* ---------- tarjetas de paso ---------- */
const step = (n, title, text, art, extra = '') => `<div class="step">
  <div class="art">${art}</div>
  <div class="txt"><span class="num">${n}</span><h3>${title}</h3><p>${text}</p>${extra}</div></div>`

const page = (cls, inner) => `<section class="page ${cls}">${inner}<footer><span>Navidad Secreta</span><span>${URL_APP}</span></footer></section>`
const head = (pill, title, sub = '') => `<div class="head"><span class="pill">${pill}</span><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`
const tip = (t) => `<div class="tip"><b>Truco</b> ${t}</div>`
const deco = `<svg class="deco" viewBox="0 0 794 1123" preserveAspectRatio="none" aria-hidden="true">${[[80, 190, 1.2], [700, 140, 1], [730, 520, 1.3], [60, 760, 1], [690, 900, 1.1]].map(([x, y, s]) => flake(x, y, s)).join('')}${[[740, 240, 1], [50, 460, 0.8], [720, 780, 0.9]].map(([x, y, s]) => star(x, y, s)).join('')}</svg>`

/* ---------- paginas ---------- */
const pages = []

pages.push(page('cover', `
  <div class="cover-in">
    <svg class="deco" viewBox="0 0 794 1123" preserveAspectRatio="none">${[[110, 140, 2], [680, 120, 1.6], [90, 640, 1.8], [700, 560, 2.2], [160, 980, 1.5], [640, 950, 1.9]].map(([x, y, s]) => flake(x, y, s)).join('')}${[[620, 260, 1.6], [150, 330, 1.2], [690, 760, 1.4], [120, 820, 1.1]].map(([x, y, s]) => star(x, y, s)).join('')}</svg>
    <p class="kicker">Guía fácil, paso a paso</p>
    <h1 class="big">Navidad <span>Secreta</span></h1>
    <div class="cover-art">${gift(330)}</div>
    <p class="lead">Aprende a entrar, contar qué te gusta<br/>y compartir tu código para jugar al amigo secreto.</p>
    <div class="url">${URL_APP}</div>
    <div class="cover-people">${person('grandma', 120)}${person('kid', 110)}${person('helper', 120)}</div>
  </div>`))

pages.push(page('', `${deco}
  ${head('Paso 1', 'Entra a la página', `Escribe esta dirección en el navegador de tu celular o compu y verás esta pantalla.`)}
  <div class="row center">
    <div>${scrAuth().replace('width="150"', 'width="205"')}</div>
    <div class="col">
      <div class="urlbar">${URL_APP}</div>
      <p class="big-text">Hay <b>3 caminitos</b> para entrar.<br/>Elige <b>solo uno</b>:</p>
      <div class="ways">
        <div class="way"><span class="dot" style="background:#4285f4">G</span><div><h4>Con Google</h4><p>Si ya tienes Gmail. ¡Es lo más rápido!</p></div></div>
        <div class="way"><span class="dot" style="background:${C.red}">@</span><div><h4>Con correo electrónico</h4><p>Creas una contraseña tú misma.</p></div></div>
        <div class="way"><span class="dot" style="background:${C.green}">+</span><div><h4>Cuenta asistida</h4><p>Para quien no usa correo: un familiar le ayuda.</p></div></div>
      </div>
    </div>
  </div>
  <div class="paths">
    <div class="pth"><div class="pp">${person('kid', 84)}</div><h4>Camino A</h4><p>Google</p><small>página 3</small></div>
    <div class="pth"><div class="pp">${person('helper', 84)}</div><h4>Camino B</h4><p>Correo electrónico</p><small>página 4</small></div>
    <div class="pth"><div class="pp">${person('grandma', 84)}</div><h4>Camino C</h4><p>Cuenta asistida</p><small>página 5</small></div>
  </div>
  ${tip('Ve a la página de tu caminito. ¡Cada uno tiene sus dibujos!')}`))

pages.push(page('', `${deco}
  ${head('Camino A', 'Entrar con Google', 'Solo necesitas tu cuenta de Gmail.')}
  <div class="steps rows">
    ${step(1, 'Toca el botón', 'Busca <b>“Continuar con Google”</b> y tócalo.', scrAuth('google'))}
    ${step(2, 'Elige tu cuenta', 'Toca el correo de Gmail que quieras usar.', scrGoogleList)}
    ${step(3, '¡Listo!', 'Entraste. La página te dirá que completes tu perfil.', scrWelcome)}
  </div>
  ${tip('No tienes que inventar ninguna contraseña. Google ya sabe quién eres.')}`))

pages.push(page('', `${deco}
  ${head('Camino B', 'Entrar con correo electrónico', 'Para quien tiene correo pero no usa Google.')}
  <div class="steps grid2">
    ${step(1, 'Crear cuenta', 'Toca la pestañita <b>“Crear cuenta”</b>.', scrRegister('tab'))}
    ${step(2, 'Tu correo', 'Escribe tu correo electrónico.', scrRegister('mail'))}
    ${step(3, 'Tu contraseña', 'Inventa una clave de <b>6 letras o más</b>.', scrRegister('pass'))}
    ${step(4, 'Crear mi cuenta', 'Toca el botón rojo. ¡Ya eres parte!', scrRegister('go'))}
  </div>
  <div class="note"><b>Anota tu contraseña</b> en un papelito y guárdalo. Si la olvidas, toca <b>“Olvidé mi contraseña”</b> en la pantalla de entrada y te llegará un correo para crear otra.</div>
  ${tip('La próxima vez, en vez de “Crear cuenta”, toca “Entrar” y escribe lo mismo.')}`))

pages.push(page('', `${deco}
  ${head('Camino C', 'Cuenta asistida', 'Para abuelitos y personas que no usan correo ni celular. ¡Un familiar las ayuda!')}
  <div class="duo">${person('grandma', 150)}<div class="bubble">¡Yo no necesito correo!</div><div class="bubble b2">Yo te ayudo, abuela.</div>${person('helper', 150)}</div>
  <div class="steps three">
    ${step(1, 'Entra al grupo', 'Quien organiza abre su grupo y toca <b>“Agregar a alguien sin cuenta”</b> en el Panel del anfitrión.', scrAssist1)}
    ${step(2, 'Escribe el nombre', 'Escribe su nombre y toca <b>“Crear y completar su perfil”</b>.', scrAssist)}
    ${step(3, 'Llénalo junto a ella', 'Siéntate a su lado, pregúntale qué le gusta y escribe sus respuestas (mira el Paso 2).', scrAbout)}
  </div>
  <div class="note"><b>Después del sorteo</b> toca <b>“Ver a quién le toca”</b> en la tarjeta <i>Personas que administras</i>. ¡Se lo cuentas bajito para que sea sorpresa!</div>`))

pages.push(page('', `${deco}
  ${head('Paso 2', 'Cuenta cómo eres', 'Son 4 estaciones. Toca “Siguiente” en cada una. ¡Mientras más cuentes, más fácil es acertar con tu regalo!')}
  <div class="steps grid2">
    ${step(1, 'Sobre ti', 'Pon tu <b>foto</b> (o un avatar), tu nombre, un poquito sobre ti y tu cumpleaños.', scrAbout)}
    ${step(2, 'Tus gustos', 'Escribe tus pasatiempos, películas, música… Toca <b>+</b> después de cada uno.', scrLikes)}
    ${step(3, 'Tus deseos', 'Anota los regalos que te encantaría recibir. Puedes pegar el enlace de la tienda.', scrWishes)}
    ${step(4, 'Detalles', 'Tallas y cosas que prefieres evitar. Luego toca <b>“Guardar mi perfil”</b>.', scrDetails)}
  </div>
  <div class="note"><b>Lo obligatorio</b> lleva un check en la última pantalla: nombre, foto o avatar, descripción, cumpleaños, un pasatiempo y un regalo deseado. ¡La barrita verde te muestra cuánto llevas!</div>`))

pages.push(page('', `${deco}
  ${head('Paso 3', 'Comparte tu código', 'Tu <b>ID</b> son 5 letras y números que solo tú tienes. Con él, quien organiza te mete al grupo.')}
  <div class="steps rows tight">
    ${step(1, 'Búscalo en Inicio', 'En la tarjeta rosa verás tu ID dentro de una cajita con rayitas.', scrHome)}
    ${step(2, 'Compártelo', 'Toca <b>“Compartir”</b> (o “Copiar”) y envíaselo por WhatsApp a quien organiza.', scrShare)}
    ${step(3, 'Te agregan', 'La persona lo escribe en su grupo, te ve y toca <b>“Sí, agregar”</b>.', scrGroup)}
  </div>
  <div class="idcard"><span>Mi ID es</span><strong>AB3K9</strong><small>(el tuyo será diferente)</small></div>
  ${tip('Si tu familiar creó tu cuenta asistida, ¡tu ID ya existe! Él o ella se encarga de todo.')}`))

pages.push(page('', `${deco}
  <div class="finale">
    <h1>¡Ya estás listo!</h1>
    <div class="cover-art">${gift(220)}</div>
    <ol class="final-list">
      <li><b>Entraste</b> con Google, correo o cuenta asistida.</li>
      <li><b>Contaste</b> qué te gusta y qué quieres.</li>
      <li><b>Compartiste</b> tu código con quien organiza.</li>
    </ol>
    <p class="lead">Cuando quien organiza haga el sorteo, entra a tu grupo,<br/>toca el regalo grande y descubre a quién le toca.</p>
    <p class="secret">¡Shhh! Es un secreto. No se lo cuentes a nadie.</p>
    <div class="cover-people">${person('kid', 100)}${person('grandma', 100)}${person('helper', 100)}</div>
  </div>`))

const css = `
@page { size: A4; margin: 0 }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { margin: 0; font-family: 'Nunito', 'Segoe UI', sans-serif; color: ${C.ink}; background: #fff }
h1, h2, h3, h4, .pill, .num, .kicker, .url, .urlbar { font-family: 'Fredoka', 'Trebuchet MS', 'Segoe UI', sans-serif }
.page { position: relative; width: 210mm; height: 297mm; padding: 15mm 14mm 18mm; background: ${C.cream}; overflow: hidden; page-break-after: always; border: 0 }
.page::before { content: ''; position: absolute; inset: 6mm; border: 3px dashed ${C.pink}; border-radius: 20px; pointer-events: none }
.deco { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: .75 }
.head { position: relative; text-align: center; margin-bottom: 8mm }
.pill { display: inline-block; background: ${C.red}; color: #fff; font-weight: 600; font-size: 17px; padding: 4px 20px; border-radius: 99px; letter-spacing: .5px }
h1 { margin: 8px 0 4px; font-size: 40px; line-height: 1.1; color: ${C.ink} }
.sub { margin: 4px auto 0; max-width: 150mm; font-size: 16.5px; color: #6c5862; line-height: 1.35 }
.row { display: flex; gap: 10mm; align-items: center; justify-content: center; position: relative }
.row .col { max-width: 88mm }
.big-text { font-size: 20px; line-height: 1.35; margin: 8px 0 14px }
.urlbar { background: #fff; border: 3px solid ${C.green}; border-radius: 14px; padding: 10px 14px; font-size: 17px; font-weight: 600; color: ${C.green}; text-align: center }
.ways { display: flex; flex-direction: column; gap: 10px }
.way { display: flex; gap: 12px; align-items: center; background: #fff; border: 2px solid #ecd9de; border-radius: 16px; padding: 10px 14px }
.way h4 { margin: 0; font-size: 18px } .way p { margin: 2px 0 0; font-size: 14.5px; color: #6c5862; line-height: 1.25 }
.dot { flex: none; width: 42px; height: 42px; border-radius: 50%; color: #fff; font-family: 'Fredoka', sans-serif; font-weight: 700; font-size: 22px; display: grid; place-items: center }
.steps { position: relative; display: grid; gap: 7mm 6mm; margin-top: 4mm; justify-items: center }
.steps.three { grid-template-columns: repeat(3, 1fr) }
.steps.four { grid-template-columns: repeat(4, 1fr); gap: 4mm }
.steps.four.small { grid-template-columns: repeat(4, 1fr) }
.step { display: flex; flex-direction: column; align-items: center; background: #fff; border: 2px solid #f0d9df; border-radius: 18px; padding: 10px 8px 12px; width: 100%; height: 100% }
.step .art { display: flex; justify-content: center; height: 170px; align-items: center }
.steps.three .step .art svg { width: 112px; height: auto }
.steps.four .step .art svg { width: 82px; height: auto }
.steps.four .art { height: 150px }
.step .txt { text-align: center; position: relative; padding-top: 14px; margin-top: 6px }
.num { position: absolute; top: -16px; left: 50%; transform: translateX(-50%); width: 34px; height: 34px; border-radius: 50%; background: ${C.green}; color: #fff; font-weight: 700; font-size: 19px; display: grid; place-items: center; border: 3px solid #fff }
.step h3 { margin: 4px 0 4px; font-size: 19px; color: ${C.red} }
.step p { margin: 0; font-size: 14.5px; line-height: 1.3 }
.steps.four .step h3 { font-size: 17px } .steps.four .step p { font-size: 13px }
.steps.rows { grid-template-columns: 1fr; gap: 5mm }
.rows .step { flex-direction: row; align-items: center; gap: 10mm; padding: 10px 18px; justify-content: center }
.rows .step:nth-child(even) { flex-direction: row-reverse }
.rows .step .art { height: auto; width: auto; flex: none }
.steps.rows .step .art svg { width: 108px }
.rows .step .txt { padding: 0; margin: 0; text-align: left; flex: 1; max-width: 88mm }
.rows .num { position: static; transform: none; margin-bottom: 6px; width: 40px; height: 40px; font-size: 22px }
.rows .step h3 { font-size: 27px } .rows .step p { font-size: 19px; line-height: 1.35 }
.steps.rows.tight { gap: 3mm }
.steps.rows.tight .step { padding: 6px 18px } .steps.rows.tight .step .art svg { width: 88px }
.rows.tight .step h3 { font-size: 24px } .rows.tight .step p { font-size: 17px }
.steps.grid2 { grid-template-columns: 1fr 1fr; gap: 6mm 6mm }
.grid2 .step .art { height: auto; padding-bottom: 12px }
.steps.grid2 .step .art svg { width: 100px }
.grid2 .step .txt { margin-top: 10px; padding-top: 16px }
.grid2 .step h3 { font-size: 23px } .grid2 .step p { font-size: 16px }
.steps.three .step .art { height: 200px } .steps.three .step .art svg { width: 100px }
.paths { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; margin: 10mm 4mm 0 }
.pth { background: #fff; border: 2px solid #f0d9df; border-radius: 18px; text-align: center; padding: 12px 8px 14px }
.pth h4 { margin: 4px 0 0; font-size: 22px; color: ${C.red} } .pth p { margin: 2px 0; font-size: 17px; font-weight: 700 } .pth small { font-size: 14px; color: #8d7a83 }
.pp { display: flex; justify-content: center }
.tip, .note { position: relative; margin: 6mm 4mm 0; padding: 12px 16px; border-radius: 16px; font-size: 16px; line-height: 1.35 }
.tip { background: #fff4cf; border: 2px dashed ${C.gold} } .tip b { background: ${C.gold}; color: ${C.ink}; padding: 1px 10px; border-radius: 99px; margin-right: 6px; font-family: 'Fredoka', sans-serif }
.note { background: ${C.mint}; border: 2px solid #a5d9bd }
.duo { position: relative; display: flex; align-items: flex-end; justify-content: center; gap: 8mm; margin: 2mm 0 6mm }
.bubble { background: #fff; border: 2.5px solid ${C.pink}; border-radius: 20px; padding: 8px 14px; font-family: 'Fredoka', sans-serif; font-weight: 600; font-size: 16px; margin-bottom: 60px; max-width: 44mm; text-align: center }
.bubble.b2 { margin-bottom: 20px; border-color: ${C.green}; order: 3 }
.duo svg:last-child { order: 4 }
.idcard { position: relative; margin: 5mm auto 0; width: 110mm; text-align: center; border: 3px dashed ${C.red}; border-radius: 20px; background: #fff; padding: 6px }
.idcard span { display: block; font-family: 'Fredoka'; font-size: 17px } .idcard strong { display: block; font-family: 'Fredoka'; font-size: 46px; letter-spacing: 10px; color: ${C.red}; line-height: 1.1 } .idcard small { color: #7a6870; font-size: 14px }
footer { position: absolute; left: 14mm; right: 14mm; bottom: 9mm; display: flex; justify-content: space-between; font-size: 12px; color: #8d7a83 }
.cover { background: linear-gradient(#fde3e8, #fff8f4 60%, ${C.mint}) }
.cover-in { position: relative; height: 100%; text-align: center; padding-top: 10mm }
.kicker { display: inline-block; background: ${C.green}; color: #fff; padding: 6px 22px; border-radius: 99px; font-size: 19px; font-weight: 600 }
.big { font-size: 78px; margin: 18px 0 0; line-height: 1 } .big span { color: ${C.red} }
.cover-art { position: relative; margin: 6mm 0; display: flex; justify-content: center }
.lead { position: relative; font-size: 21px; line-height: 1.4; margin: 0 auto }
.url { position: relative; display: inline-block; margin-top: 8mm; background: #fff; border: 3px solid ${C.green}; color: ${C.green}; font-weight: 700; font-size: 24px; padding: 10px 24px; border-radius: 16px }
.cover-people { position: relative; display: flex; justify-content: center; align-items: flex-end; gap: 6mm; margin-top: 8mm }
.finale { position: relative; text-align: center; padding-top: 8mm } .finale h1 { font-size: 56px; color: ${C.red} }
.final-list { text-align: left; display: inline-block; font-size: 21px; line-height: 1.7; margin: 4mm 0 } .final-list li::marker { color: ${C.green}; font-weight: 700 }
.secret { position: relative; display: inline-block; background: ${C.gold}; padding: 8px 22px; border-radius: 99px; font-family: 'Fredoka'; font-weight: 600; font-size: 20px; margin-top: 6mm }
`

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"/><title>Guía fácil - Navidad Secreta</title>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet"/>
<style>${css}</style></head><body>${pages.join('\n')}</body></html>`

writeFileSync(join(here, 'guia.html'), html)
console.log('guia.html listo,', pages.length, 'paginas')
