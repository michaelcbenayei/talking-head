import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { HeadStyle } from '../types'

const isTalking = atom({ plugin: 'talking-head', key: 'isTalking' } as const, false)
const frame = atom({ plugin: 'talking-head', key: 'frame' } as const, 0)
const isHidden = atom({ plugin: 'talking-head', key: 'isHidden' } as const, false)
const style = atom({ plugin: 'talking-head', key: 'character' } as const, 'merlin' as HeadStyle)


const MERLIN_SAY = [
'Abracadabra!',
'consulting the crystal ball…',
'hocus pocus, let me focus',
"you're a wizard, mortal… wait, no, I am",
'one does not simply rush a spell',
'stirring the cauldron of thought ✨',
'my staff is buffering…',
"it's not a hat, it's a thinking cone",
'wand-ering through the possibilities',
'by my beard, an answer approaches!',
'spell check… literally',
'that was a hex-cellent question',
'wizard at work, please wand-er elsewhere',
'brewing up something potion-tially great',
'casting a long spell… worth the wait',
'my spell-ing is a bit rusty',
'conjuring a reply out of thin air',
'robe-ing my brain for answers',
'ever-y little spell is magic',
'charmed, I\'m sure ✨',
'hold on to your hats… mine is pointy',
'this calls for some serious sorcery',
'it\'s wizard-ry, not rocket science',
'beard-ly any time at all',
'potion in motion',
'I put a spell on you… answer incoming',
'wand-erful things are brewing',
'trust me, I\'m a professional wizard',
'a wizard is never late… mostly',
'spellbound by your question',
'just a little hocus focus',
'cauldron\'s bubbling, thoughts are troubling',
'presto change-o!',
'summoning the right words',
'my familiar is fetching the answer',
'tome for some research',
'making it all appear like magic',
'enchanted to help',
'staff meeting in progress 🪄',
'shazam… almost',
'sorcerer\'s apprentice? no, sorcerer\'s expert',
'reading the runes',
'alakazam, here I am',
'feeling a bit spell-bound today',
'witch way to the answer? this way',
'mystic-ally working on it',
'tickling the ivory tower of knowledge',
'one wave of the wand, coming up',
]
const GLYPHS: Record<string, string[]> = {
A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'],
J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
M: ['10001', '11011', '10101', '10001', '10001'], N: ['1001', '1101', '1011', '1001', '1001'], O: ['111', '101', '101', '101', '111'],
P: ['110', '101', '110', '100', '100'], Q: ['111', '101', '101', '111', '001'], R: ['110', '101', '110', '101', '101'],
S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '011'],
V: ['101', '101', '101', '101', '010'], W: ['10001', '10001', '10101', '11011', '10001'], X: ['101', '101', '010', '101', '101'],
Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'], ' ': ['00', '00', '00', '00', '00'],
'.': ['0', '0', '0', '0', '1'], ',': ['0', '0', '0', '1', '1'], '!': ['1', '1', '1', '0', '1'], '?': ['111', '001', '010', '000', '010'],
"'": ['1', '1', '0', '0', '0'], '-': ['000', '000', '111', '000', '000'], '*': ['000', '101', '010', '101', '000'], '…': ['00000', '00000', '00000', '00000', '10101'],
}
const lower = (top: number, rows: string[]) => [...Array.from({ length: top }, () => '0'.repeat(rows[0]?.length ?? 3)), ...rows]
Object.assign(GLYPHS, {
a: lower(1, ['110', '011', '101', '011']), b: lower(0, ['100', '110', '101', '101', '110']), c: lower(1, ['011', '100', '100', '011']),
d: lower(0, ['001', '011', '101', '101', '011']), e: lower(1, ['010', '101', '110', '011']), f: lower(0, ['011', '010', '111', '010', '010']),
g: lower(1, ['011', '101', '011', '001', '110']), h: lower(0, ['100', '110', '101', '101', '101']), i: lower(0, ['1', '0', '1', '1', '1']),
j: lower(0, ['01', '00', '01', '01', '01', '10']), k: lower(0, ['100', '101', '110', '110', '101']), l: lower(0, ['10', '10', '10', '10', '01']),
m: lower(1, ['11110', '10101', '10101', '10101']), n: lower(1, ['110', '101', '101', '101']), o: lower(1, ['010', '101', '101', '010']),
p: lower(1, ['110', '101', '101', '110', '100']), q: lower(1, ['011', '101', '101', '011', '001']), r: lower(1, ['011', '100', '100', '100']),
s: lower(1, ['011', '110', '011', '110']), t: lower(0, ['010', '111', '010', '010', '001']), u: lower(1, ['101', '101', '101', '011']),
v: lower(1, ['101', '101', '101', '010']), w: lower(1, ['10101', '10101', '10101', '01010']), x: lower(1, ['101', '010', '010', '101']),
y: lower(1, ['101', '101', '011', '001', '110']), z: lower(1, ['111', '001', '100', '111']),
})
const PIXEL_ROWS = 6 // capitals use rows 0-4; lowercase tails reach row 5
const PIXEL_SCALE = 1.875 // just under the first size (2)
const pixelCache = new Map<string, { svg: string; w: number }>()
const LETTER_COLORS = ['#fff4e6', '#ffd640', '#ff8fd0', '#7fd4ff', '#9dff8a', '#c9a8ff', '#ffb36b']
const PIXEL_PAD = 1 // room above and below for the wiggle
function pixelText(text: string, color: string, calm = false, tape?: string[]): { svg: string; w: number } {
const key = (calm ? 'calm' : '') + (tape ? tape.join('') : '') + color + text
const hit = pixelCache.get(key)
if (hit) return hit
const pick = () => LETTER_COLORS[Math.floor(Math.random() * LETTER_COLORS.length)] ?? color
let x = 0, out = '', n = 0
for (const ch of text) {
const g = GLYPHS[ch] ?? GLYPHS[ch.toUpperCase()]
if (!g) continue // emoji and anything else the font lacks are left out
let px = ''
g.forEach((row, y) => [...row].forEach((b, i) => { if (b === '1') px += `<rect x="${x + i}" y="${y}" width="1" height="1"/>` }))
if (px && ch !== ' ' && calm) {
out += `<g fill="${color}">${px}<animateTransform attributeName="transform" type="translate" values="0 0;0 -0.6;0 0;0 0.6;0 0" ` +
`calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" dur="3.2s" begin="-${(10 - n * 0.16).toFixed(2)}s" repeatCount="indefinite"/></g>`
n++
} else if (px && ch !== ' ') {
const cols = tape ? tape.join(';') : [color, pick(), pick(), pick(), color].join(';')
const cdur = tape ? '1.2' : (1.2 + Math.random() * 2.2).toFixed(2)
const wig = ['0 0', `0 ${-(0.3 + Math.random() * 0.5).toFixed(2)}`, '0 0', `0 ${(0.3 + Math.random() * 0.5).toFixed(2)}`, '0 0'].join(';')
const wdur = (0.6 + Math.random() * 0.8).toFixed(2)
out += `<g fill="${color}">${px}` +
`<animate attributeName="fill" values="${cols}" dur="${cdur}s" begin="-${(tape ? x / 13 : Math.random() * 3).toFixed(2)}s" calcMode="discrete" repeatCount="indefinite"/>` +
`<animateTransform attributeName="transform" type="translate" values="${wig}" dur="${wdur}s" begin="-${(Math.random() * 1.4).toFixed(2)}s" repeatCount="indefinite"/></g>`
}
x += (g[0]?.length ?? 2) + 1
}
const w = Math.max(1, x - 1)
const made = { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-PIXEL_PAD} ${w} ${PIXEL_ROWS + 2 * PIXEL_PAD}" shape-rendering="crispEdges">${out}</svg>`, w }
pixelCache.set(key, made)
return made
}
const MERLIN_IDLE = ['*strokes beard*', 'zzz…', '*polishes crystal ball*', '*adjusts pointy hat*', 'summon me with a question']

const PAL: Record<string, string> = {
k: '#222034', s: '#f7c496', S: '#d6966e', w: '#ffffff', r: '#dc322f', y: '#ffd640', m: '#c846c8', M: '#7832a0',
}
const BASE = [
'................', // the tassel is drawn on its own, in gold
'........m.......',
'.......mmm......',
'.....mmmmym.....',
'....mmymmmmm....',
'..mmmmmmmmmymm..',
'kkkkkkkkkkkkkkkk',
'..kssssssssssk..',
'..kswwsssswwsk..',
'..kskksssskksk..',
'..kssssSSssssk..',
'.kwwwwwwwwwwwwk.',
'.kwwwwkkkkwwwwk.',
'.kwwwwwwwwwwwwk.',
'..kwwwwwwwwwwk..',
'....kkkwwkkk....',
]
const EYE_ROW = 9
const BLINK_ROW = '..kssSSssSSssk..'
const MOUTH_ROW = 12
const MOUTHS = ['.kwwwwkkkkwwwwk.', '.kwwwkrrrrkwwwk.', '.kwwwwkrrkwwwwk.', '.kwwwkkkkkkwwwk.']

function runs(row: string, y: number, skipStars = false): string {
let out = ''
for (let x = 0; x < row.length; ) {
const c = row[x] ?? '.'
let n = 1
while (row[x + n] === c) n++
if (c !== '.' && !(skipStars && c === 'y')) out += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${PAL[c] ?? '#000'}"/>`
x += n
}
return out
}
function stars(): string {
let out = ''
BASE.forEach((row, y) => [...row].forEach((c, x) => {
if (c === 'y') out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${PAL.y}"/>`
}))
return out
}
function show(values: string, dur: string, extra = ''): string {
return `<animate attributeName="opacity" values="${values}" dur="${dur}" calcMode="discrete" repeatCount="indefinite"${extra}/>`
}
function merlinSvg(talking: boolean): string {
const body = BASE.map((r, y) => (y === EYE_ROW || y === MOUTH_ROW ? '' : runs(r, y, true))).join('')
const eyes = `<g>${runs(BASE[EYE_ROW] ?? '', EYE_ROW)}${show('1;0;1', '4s', ' keyTimes="0;0.93;0.97"')}</g>` +
`<g opacity="0">${runs(BLINK_ROW, EYE_ROW)}${show('0;1;0', '4s', ' keyTimes="0;0.93;0.97"')}</g>`
const order = [0, 1, 2, 1, 3, 2, 1, 0]
const mouth = talking
? MOUTHS.map((m, i) => `<g opacity="0">${runs(m, MOUTH_ROW)}${show(order.map(o => (o === i ? 1 : 0)).join(';'), '1.1s')}</g>`).join('')
: runs(MOUTHS[0] ?? '', MOUTH_ROW)
const twinkle = `<g>${stars()}${show(talking ? '1;0.2;1;0.6' : '1;0.5', talking ? '0.8s' : '2.4s')}</g>`
const bob = talking
? '<animateTransform attributeName="transform" type="translate" values="0 0;0 -0.6;0 0;0 -0.3" dur="0.55s" calcMode="discrete" repeatCount="indefinite"/>'
: ''
const tasselPx = `<rect x="10" y="0" width="1" height="1" fill="#ffd640"/><rect x="11" y="0" width="1" height="1" fill="#c99a1e"/>`
const tassel = talking
? `<g>${tasselPx}<animateTransform attributeName="transform" type="translate" values="0 0;-2 -1;-4 0;-2 0.5" dur="0.6s" calcMode="discrete" repeatCount="indefinite"/></g>`
: tasselPx
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1 16 17" shape-rendering="crispEdges"><g>${body}${tassel}${eyes}${mouth}${twinkle}${bob}</g></svg>`
}

const WAND_VB_W = 20
function withWand(svg: string, lit: boolean): string {
const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
let wand = ''
if (lit) {
const stick = [[15, 13], [15, 12], [16, 11], [16, 10], [17, 9], [17, 8]]
.map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="#8a5a2b"/>`).join('') +
`<rect x="15" y="14" width="1" height="1" fill="#5b3a1c"/>`
const tip = `<g><rect x="18" y="6" width="1" height="1" fill="#ffffff"/><rect x="17" y="6" width="1" height="1" fill="#ffd640"/>` +
`<rect x="18" y="7" width="1" height="1" fill="#ffd640"/><rect x="18" y="5" width="1" height="1" fill="#ffd640"/>` +
`<rect x="19" y="6" width="1" height="1" fill="#ffd640" opacity="0.6"/>` +
`<animate attributeName="opacity" values="1;0.55;1;0.8" dur="0.5s" repeatCount="indefinite"/></g>`
const wave = '<animateTransform attributeName="transform" type="rotate" values="0 15 14;-3 15 14;0 15 14;2 15 14;0 15 14" dur="1.4s" repeatCount="indefinite"/>'
wand = `<g>${stick}${tip}${wave}</g>`
}
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1 ${WAND_VB_W} 17" shape-rendering="crispEdges">${inner}${wand}</svg>`
}



const FLY_W = 150
const FLY_H = 10
function magicLayer(W: number, H: number, fromWand: boolean, shotsOnly = false, pal?: string[], withSwirls = true): string {
const FLY_W = W, FLY_H = H
const C = pal ?? ['#ffd640', '#ffffff', '#c846c8', '#7fd4ff', '#ff8fd0', '#9dff8a']
const rnd = (lo: number, hi: number) => lo + Math.random() * (hi - lo)
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)]!
const wander = (dx: number, dy: number, lo: number, hi: number) => {
const pts = ['0 0']
const n = 3 + Math.floor(Math.random() * 3)
for (let i = 0; i < n; i++) pts.push(`${rnd(-dx, dx).toFixed(1)} ${rnd(-dy, dy).toFixed(1)}`)
pts.push('0 0')
const k = pts.map((_, i) => (i / (pts.length - 1)).toFixed(3)).join(';')
const spl = pts.slice(1).map(() => '0.45 0 0.55 1').join(';')
return `<animateTransform attributeName="transform" type="translate" values="${pts.join(';')}" keyTimes="${k}" calcMode="spline" keySplines="${spl}" dur="${rnd(lo, hi).toFixed(2)}s" begin="-${rnd(0, 4).toFixed(2)}s" repeatCount="indefinite"/>`
}
const nSwirl = Math.max(1, Math.round((4 + Math.random() * 3) * W / 150))
const swirlX = Array.from({ length: nSwirl }, (_, i) => ((i + 0.5) / nSwirl) * (FLY_W - 16) + 10 + rnd(-5, 5))
const swirl = (cx: number, cy: number, r: number, color: string, dur: number, dir: number, n: number) => {
const dots = Array.from({ length: n }, (_, k) => {
const t = (k / n) * Math.PI * 2
const rr = r * (0.55 + 0.45 * (k / (n - 1)))
return `<rect x="${(cx + Math.cos(t) * rr - 0.5).toFixed(2)}" y="${(cy + Math.sin(t) * rr - 0.5).toFixed(2)}" width="1" height="1" fill="${color}" opacity="${(0.35 + (k / (n - 1)) * 0.65).toFixed(2)}"/>`
}).join('')
return `<g shape-rendering="geometricPrecision">${dots}<animateTransform attributeName="transform" type="rotate" values="0 ${cx.toFixed(1)} ${cy};${dir * 360} ${cx.toFixed(1)} ${cy}" dur="${dur.toFixed(2)}s" repeatCount="indefinite"/></g>`
}
const swirls = swirlX
.map((_, i) => {
const dur = rnd(9, 17).toFixed(2)
const begin = `-${((i / swirlX.length) * Number(dur) + rnd(0, 2)).toFixed(2)}s`
const flow =
`<animateTransform attributeName="transform" type="translate" values="-6 0;${FLY_W + 6} 0" dur="${dur}s" begin="${begin}" repeatCount="indefinite"/>` +
`<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="${dur}s" begin="${begin}" repeatCount="indefinite"/>`
return `<g>${'<g>' + swirl(0, rnd(H * 0.4, H * 0.6), Math.min(rnd(2.5, 4), H * 0.45), pick(C), rnd(3.5, 7), pick([1, -1]), 6 + Math.floor(Math.random() * 4)) + wander(0.1, 1.5, 3, 6) + '</g>'}${flow}</g>`
})
.join('')
const nStar = Math.max(2, Math.round((12 + Math.random() * 8) * W / 150))
const stars = Array.from({ length: nStar }, () => {
let x = Math.round(rnd(3, FLY_W - 3))
let y = Math.round(rnd(1, FLY_H - 2))
for (let t = 0; t < 5 && swirlX.some(sx => Math.abs(sx - x) < 4); t++) x = Math.round(rnd(3, FLY_W - 3))
const c = pick(C)
const arm = Math.random() < 0.5 ? 2 : 1
const cx = Number(snap(x + 0.5)), cy = Number(snap(y + 0.5))
const cross =
`<rect x="${(cx - arm * PX).toFixed(4)}" y="${cy.toFixed(4)}" width="${((2 * arm + 1) * PX).toFixed(4)}" height="${PX.toFixed(4)}" fill="${c}"/>` +
`<rect x="${cx.toFixed(4)}" y="${(cy - arm * PX).toFixed(4)}" width="${PX.toFixed(4)}" height="${((2 * arm + 1) * PX).toFixed(4)}" fill="${c}"/>`
return `<g opacity="0" shape-rendering="geometricPrecision">${cross}` +
`<animate attributeName="opacity" values="0;1;0.3;1;0" dur="${rnd(1.1, 2.4).toFixed(2)}s" begin="${rnd(0, 1.5).toFixed(2)}s" repeatCount="indefinite"/>` +
(Math.random() < 0.6 ? wander(6, 1.5, 4, 8) : '') + '</g>'
}).join('')
const shots = !fromWand ? '' : Array.from({ length: 5 + Math.floor(Math.random() * 4) }, () => {
const dur = rnd(2, 3.4).toFixed(2)
const d = rnd(0, 2).toFixed(2)
return `<rect x="0" y="${rnd(3, 7).toFixed(1)}" width="1" height="1" fill="${pick(C)}" opacity="0">` +
`<animateTransform attributeName="transform" type="translate" values="0 0;${rnd(FLY_W * 0.6, FLY_W).toFixed(0)} ${rnd(-3, 3).toFixed(1)}" dur="${dur}s" begin="${d}s" repeatCount="indefinite"/>` +
`<animate attributeName="opacity" values="1;1;0" keyTimes="0;0.7;1" dur="${dur}s" begin="${d}s" repeatCount="indefinite"/></rect>`
}).join('')
return shotsOnly ? shots : `${stars}${withSwirls ? swirls : ''}${shots}`
}

const SKY = '#34407a'
const PX = 1 / 3 // one screen pixel in drawing units (the band draws at exactly 3x)
const snap = (v: number) => (Math.floor(v * 3) / 3).toFixed(4)
function skyStars(n: number, w = FLY_W, h = FLY_H): string {
return Array.from({ length: n }, () => {
const x = snap(Math.random() * w)
const y = snap(Math.random() * h)
const o = (0.35 + Math.random() * 0.5).toFixed(2)
const dur = (2.5 + Math.random() * 4).toFixed(2)
return `<rect x="${x}" y="${y}" width="${PX}" height="${PX}" fill="#f2f4ff" opacity="${o}">` +
`<animate attributeName="opacity" values="${o};0.05;${o}" dur="${dur}s" begin="-${(Math.random() * 4).toFixed(2)}s" repeatCount="indefinite"/></rect>`
}).join('')
}
function skyExtras(FLY_W = 150, FLY_H = 10, noGalaxy = false): string {
const r = (lo: number, hi: number) => lo + Math.random() * (hi - lo)
const gx = r(FLY_W * 0.35, FLY_W * 0.85).toFixed(1), gy = r(4.5, 5.5).toFixed(1)
const arm = (rot: number) => [[2.2, 0.12], [1.5, 0.22], [0.9, 0.45]].map(([w, o]) =>
`<path d="M 0 0 q 3 -2.2 6 -0.6 q 2.5 1.6 1.2 3.4" fill="none" stroke="#b9a6ff" stroke-width="${w}" stroke-linecap="round" opacity="${o}" transform="rotate(${rot})"/>`).join('')
const galaxy =
`<defs>` +
`<radialGradient id="gcore"><stop offset="0" stop-color="#fff2d6" stop-opacity="0.75"/><stop offset="0.45" stop-color="#c9a8ff" stop-opacity="0.3"/><stop offset="1" stop-color="#7f8cff" stop-opacity="0"/></radialGradient></defs>` +
`<g opacity="0.75" shape-rendering="geometricPrecision"><g transform="translate(${gx} ${gy}) rotate(-12) scale(1 0.42)">` +
`<circle r="7" fill="url(#gcore)"/><g>${arm(0)}${arm(180)}` +
`<animateTransform attributeName="transform" type="rotate" values="0;360" dur="90s" begin="-${r(0, 90).toFixed(2)}s" repeatCount="indefinite"/></g></g></g>`
const big = Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => {
const cx = Number(snap(r(4, FLY_W - 4))), cy = Number(snap(r(1.5, FLY_H - 2)))
const c = ['#fff6c8', '#d8e4ff', '#ffd9f2'][Math.floor(Math.random() * 3)] ?? '#fff6c8'
const bar = (x: number, y: number, w: number, h: number, fill: string, o = 1) =>
`<rect x="${x.toFixed(4)}" y="${y.toFixed(4)}" width="${w.toFixed(4)}" height="${h.toFixed(4)}" fill="${fill}" opacity="${o}"/>`
const d = r(2.5, 4.5).toFixed(2)
return `<g shape-rendering="geometricPrecision">${bar(cx - 3 * PX, cy, 7 * PX, PX, c, 0.55)}${bar(cx, cy - 3 * PX, PX, 7 * PX, c, 0.55)}` +
`${bar(cx - PX, cy, 3 * PX, PX, c)}${bar(cx, cy - PX, PX, 3 * PX, c)}${bar(cx, cy, PX, PX, '#ffffff')}` +
`<animate attributeName="opacity" values="1;0.45;1" dur="${d}s" begin="-${r(0, 3).toFixed(2)}s" repeatCount="indefinite"/></g>`
}).join('')
const cycle = r(9, 16).toFixed(2)
const sx = r(FLY_W * 0.2, FLY_W * 0.7), sy = r(0.5, 3)
const shoot =
`<defs><linearGradient id="tail" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>` +
`<g opacity="0" shape-rendering="geometricPrecision"><rect x="${(sx - 9).toFixed(2)}" y="${sy.toFixed(2)}" width="9" height="${PX.toFixed(4)}" fill="url(#tail)" transform="rotate(14 ${sx.toFixed(2)} ${sy.toFixed(2)})"/>` +
`<rect x="${sx.toFixed(2)}" y="${(sy - PX / 2).toFixed(3)}" width="${(2 * PX).toFixed(4)}" height="${(2 * PX).toFixed(4)}" fill="#ffffff"/>` +
`<animateTransform attributeName="transform" type="translate" values="0 0;0 0;34 8.5;34 8.5" keyTimes="0;0.9;0.97;1" dur="${cycle}s" begin="${r(1, 6).toFixed(2)}s" repeatCount="indefinite"/>` +
`<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.9;0.905;0.95;0.97;1" dur="${cycle}s" begin="${r(1, 6).toFixed(2)}s" repeatCount="indefinite"/></g>`
return (noGalaxy ? '' : galaxy) + big + shoot
}
function live(make: () => string): () => string {
let inner = '', t0 = 0
return () => {
if (!inner) { inner = make(); t0 = Date.now() }
const dt = (Date.now() - t0) / 1000
return inner.replace(/begin="(-?)([\d.]+)s"/g, (_m, neg: string, v: string) => `begin="${((neg ? -Number(v) : Number(v)) - dt).toFixed(2)}s"`)
}
}
function popStars(n: number, w = FLY_W, h = FLY_H): string {
return Array.from({ length: n }, () => {
const x = Number(snap(3 + Math.random() * (w - 6))), y = Number(snap(1.5 + Math.random() * Math.max(0.1, h - 3)))
const c = ['#ffffff', '#fff6c8', '#d8e4ff', '#ffd9f2'][Math.floor(Math.random() * 4)] ?? '#ffffff'
const bar = (bx: number, by: number, bw: number, bh: number, o = 1) =>
`<rect x="${bx.toFixed(4)}" y="${by.toFixed(4)}" width="${bw.toFixed(4)}" height="${bh.toFixed(4)}" fill="${c}" opacity="${o}"/>`
const dur = (7 + Math.random() * 9).toFixed(2)
const on = (0.55 + Math.random() * 0.3).toFixed(2)
return `<g opacity="0" shape-rendering="geometricPrecision">${bar(x - 2 * PX, y, 5 * PX, PX, 0.7)}${bar(x, y - 2 * PX, PX, 5 * PX, 0.7)}${bar(x, y, PX, PX)}` +
`<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${on};${(Number(on) + 0.06).toFixed(2)};${(Number(on) + 0.16).toFixed(2)};${(Number(on) + 0.24).toFixed(2)};1" dur="${dur}s" begin="-${(Math.random() * 16).toFixed(2)}s" repeatCount="indefinite"/></g>`
}).join('')
}

const HAZE = ['#3d4683', '#4a4a8c', '#5c4e92', '#6f5495', '#84598f', '#9a6289']
const HAZE_BAND = 1
const HAZE_H = HAZE.length * HAZE_BAND
const MTN_W = 60
const TOP = ['#1d2350', '#242b5e', '#2a336b', '#2f3a73']
const MTN_UP = 17 // the part above the sunset, as tall as Merlin
const MTN_H = MTN_UP + HAZE_H
const RIDGE = (x: number) => Math.max(14 - Math.abs(x - 40) * 0.75, 9 - Math.abs(x - 53) * 0.9)
function mountainFront(): string {
const px = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
let out = ''
for (let x = 0; x < MTN_W; x++) { const hgt = Math.round(Math.max(0, RIDGE(x))); if (hgt > 0) out += px(x, MTN_H - hgt, 1, hgt, '#6a8fb5') }
for (const [tx, th] of [[29, 5], [33, 7], [36, 5], [46, 6], [49, 8], [52, 5], [56, 7], [59, 6]] as [number, number][]) {
for (let k = 0; k < th - 1; k++) { const half = Math.floor((k + 1) / 2); out += px(tx - half, MTN_H - th + k, 2 * half + 1, 1, '#2e5a3c') }
out += px(tx, MTN_H - 1, 1, 1, '#2e5a3c')
}
out += px(26, MTN_H - 1, MTN_W - 26, 1, '#2e5a3c')
return out
}
const MOUNTAIN_FRONT = mountainFront()
const SCENE_W = 560 // wider than any band; the left part is cut off on narrower windows
const SCENE_H = 32 // a little taller than the band; it is pinned to the bottom, so the top may be cut
const SCENE_HAZE_Y = SCENE_H - HAZE_H
function sceneBase(): string {
const px = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const top = SCENE_H - 27 // where the band's top roughly is
// daytime: a strip of outer space at the very top fades into a bright blue sky
// a smooth blend in fine strips, from deep space through twilight blue down to day
const stops: [number, number[]][] = [[0, [11, 14, 42]], [0.28, [22, 29, 74]], [0.55, [58, 88, 160]], [0.8, [118, 172, 232]], [1, [184, 222, 247]]]
let out = px(0, 0, SCENE_W, SCENE_H, '#b8def7')
const G = top + 17
for (let y = 0; y < G; y += 0.5) {
const t = y / G, i = stops.findIndex(([at]) => at >= t), [a0, c0] = stops[Math.max(0, i - 1)]!, [a1, c1] = stops[i]!
const f = a1 > a0 ? (t - a0) / (a1 - a0) : 0
out += px(0, y, SCENE_W, 0.55, '#' + c0.map((v, k) => Math.round(v + ((c1[k] ?? v) - v) * f).toString(16).padStart(2, '0')).join(''))
}
out += ['#c4e5f8', '#cfeaf9', '#d9eff9', '#e2f3fa', '#eaf6fb', '#f0f8fb'].map((c, i) => px(0, SCENE_HAZE_Y + i, SCENE_W, 1, c)).join('')
out += skyStars(110, SCENE_W, top + 6) + popStars(8, SCENE_W, top + 5)
out += `<g transform="translate(${SCENE_W - MTN_W - 300} ${top - 3})">${skyExtras(300, 10, true)}</g>`
const mx = SCENE_W - MTN_W, my = SCENE_H - MTN_H
const cx = mx + 22, cy = my + 4.5, R = 2.6
let moon = '', halo = ''
for (let y = cy - R - 2; y <= cy + R + 2; y += PX) for (let x = cx - R - 2; x <= cx + R + 2; x += PX) {
const d = Math.hypot(x + PX / 2 - cx, y + PX / 2 - cy)
const cut = Math.hypot(x + PX / 2 - (cx + 1.3), y + PX / 2 - (cy - 0.7))
if (d <= R && cut > R * 0.9) moon += `<rect x="${snap(x)}" y="${snap(y)}" width="${PX.toFixed(4)}" height="${PX.toFixed(4)}"/>`
}
halo = `<circle cx="${cx}" cy="${cy}" r="${R + 2}" fill="#ffffff" opacity="0.12"/><circle cx="${cx}" cy="${cy}" r="${R + 1}" fill="#ffffff" opacity="0.14"/>`
out += `<g shape-rendering="geometricPrecision">${halo}</g><g fill="#f8f4e0">${moon}</g>`
const cloud = (rows: number[], y: number, color: string, dur: number) => {
const body = rows.map((wd, k) => `<rect x="${(-wd / 2).toFixed(1)}" y="${y + k}" width="${wd}" height="1"/>`).join('')
return `<g fill="${color}" opacity="0.85">${body}<animateTransform attributeName="transform" type="translate" values="-20 0;${SCENE_W + 20} 0" dur="${dur.toFixed(0)}s" begin="-${(Math.random() * dur).toFixed(0)}s" repeatCount="indefinite"/></g>`
}
// a small jagged range off to the left of the mountain: two hazy layers of sharp peaks standing
// on the bottom line, snow on the tallest, rising out of the horizon at its far end
// the range is fixed: a seeded random, so its skyline is the same in every session and never resets
const range = (x0: number, x1: number, lo: number, hi: number, gap: number, color: string, snowAbove: number, seed: number) => {
let st = seed >>> 0
const rand = () => { st = (st + 0x6d2b79f5) >>> 0; let t = st; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const rr = (a: number, b: number) => a + rand() * (b - a)
// peaks of mixed heights and slopes, some close together, some far apart
const peaks: [number, number, number][] = []
for (let x = x0 + rr(0, gap); x < x1; x += rr(gap * 0.5, gap * 1.6)) peaks.push([x, lo + (hi - lo) * rand() ** 1.6, rr(0.4, 0.85)])
const height = (x: number) => {
const t = Math.min(1, (x - x0) / 26), fade = t * t * (3 - 2 * t)
return Math.max(0, ...peaks.map(([px, ph, sl]) => ph - Math.abs(x - px) * sl)) * fade
}
let d = `M${x0} ${SCENE_H}`, snow = ''
for (let x = x0; x < x1; x++) {
const hgt = height(x + 0.5)
d += `V${(SCENE_H - hgt).toFixed(1)}H${x + 1}`
if (hgt > snowAbove) snow += `M${x} ${(SCENE_H - hgt).toFixed(1)}h1v${Math.min(1.6, hgt - snowAbove).toFixed(1)}h-1z`
}
return `<path d="${d}V${SCENE_H}z" fill="${color}"/>` + (snow ? `<path d="${snow}" fill="#f4f8ff"/>` : '')
}
out += range(mx - 112, mx + 40, 2.5, 7.2, 12, '#c6d8ec', 5.9, 1729)
out += range(mx - 82, mx + 40, 2, 5.2, 10, '#b2c9e3', 4.5, 4242)
const shapes = [[4, 9, 13], [6, 10], [3, 8, 12], [5, 9]]
for (let i = 0; i < 7; i++) out += cloud(shapes[i % shapes.length] ?? [6, 10], SCENE_HAZE_Y - 3 + Math.floor(Math.random() * 2), '#ffffff', 300 + Math.random() * 260)
// a few low ones that drift across the distant range (drawn before the main mountain, so they pass behind it)
for (let i = 0; i < 5; i++) out += cloud(shapes[(i + 1) % shapes.length] ?? [6, 10], SCENE_HAZE_Y - 1 + Math.floor(Math.random() * 3), '#ffffff', 260 + Math.random() * 220)
for (let i = 0; i < 4; i++) out += cloud([6, 10], my + 6 + Math.floor(Math.random() * 4), '#f4f9ff', 200 + Math.random() * 160)
out += `<g transform="translate(${mx} ${my})">${MOUNTAIN_FRONT}</g>`
return out
}
const sceneNow = live(sceneBase)
function sceneSvg(working: boolean): string {
const base = sceneNow()
let out = ''
for (let w = 380; w >= 140; w -= 60) {
const magic = working ? `<g transform="translate(${SCENE_W - w} ${SCENE_H - 26})">${magicLayer(w, 14, false)}</g>` : ''
out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_W} ${SCENE_H}" preserveAspectRatio="xMaxYMax slice" shape-rendering="crispEdges">${base}${magic}</svg>`
if (out.length < 128000) break
}
return out
}
const wandShots = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FLY_W} ${FLY_H}" shape-rendering="crispEdges">${magicLayer(FLY_W, FLY_H, true, true)}</svg>`
const EMPTY_FLY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FLY_W} ${FLY_H}"></svg>`
type Scene = { sky: string; fly: string }
const scene = (working: boolean): Scene => ({ sky: sceneSvg(working), fly: working ? wandShots() : EMPTY_FLY })

const MERLIN_SVG = { idle: merlinSvg(false), talking: merlinSvg(true) }
const MERLIN_BAND_SVG = { idle: withWand(MERLIN_SVG.idle, false), talking: withWand(MERLIN_SVG.talking, true) }

// ---------- Bob: a foreman barking orders at his crew on a sunny city building lot ----------
const BOB_SAY = [
'move it, move it!',
'pour that concrete!',
'hard hats on, people!',
'that beam goes THERE!',
'dig, dig, dig!',
"no coffee till the roof's up!",
'level it! LEVEL it!',
'faster with that drill!',
'bricks! I need bricks!',
'lunch is AFTER the framing!',
'up, up, up! crane it up!',
"don't make me come down there!",
"drywall won't hang itself!",
"another floor, let's go!",
'hustle, this answer is load-bearing!',
'grab the drill, Gary!',
]
const BOB_IDLE = ['*sips coffee*', '*checks blueprints*', 'ready when you are, boss', '*adjusts hard hat*']

const BPAL: Record<string, string> = {
k: '#222034', s: '#f7c496', S: '#d6966e', h: '#ffc21a', H: '#d99a00', o: '#ff7a1a', g: '#e8ecf4', b: '#3a6ea5',
n: '#7a4a26', r: '#dc322f', w: '#ffffff',
}
const B_BASE = [
'................', // the beacon is drawn on its own
'................',
'......kkkk......',
'....kkhhhhkk....',
'...khhhhHhhhk...',
'..khhhhhHhhhhk..',
'.kHHHHHHHHHHHHk.',
'..kssssssssssk..',
'..kssssssssssk..',
'..kskksssskksk..',
'..kssssSSssssk..',
'..ksnnnnnnnnsk..',
'..kssskkkksssk..',
'...kssssssssk...',
'..kbookkkkoobk..',
'.kbooogoogooobk.',
]
const B_BLINK = '..ksSSssssSSsk..'
const B_MOUTHS = ['..kssskkkksssk..', '..ksskrrrrkssk..', '..kssskrrksssk..', '..ksrrrrrrrrsk..']
// pixel art from rows of letters, in cells of size u
function art(rows: string[], pal: Record<string, string>, u = 1, y0 = 0): string {
// one path per colour, in whole pixels, scaled once: far shorter than a rect per run
const d: Record<string, string> = {}
rows.forEach((row, y) => {
for (let x = 0; x < row.length; ) {
const c = row[x] ?? '.'
let n = 1
while (row[x + n] === c) n++
if (c !== '.') d[c] = (d[c] ?? '') + `M${x} ${y + y0}h${n}v1h-${n}z`
x += n
}
})
let out = `<g transform="scale(${+u.toFixed(4)})">` + Object.entries(d).map(([c, p]) => `<path d="${p}" fill="${pal[c] ?? '#000'}"/>`).join('') + '</g>'
return out
}
const bRuns = (row: string, y: number) => art([row], BPAL, 1, y)
function bobSvg(talking: boolean, withHand = false): string {
const HAT = 7 // rows 0-6 are the hard hat; it wiggles on his head while he works
const body = B_BASE.map((r, y) => (y < HAT || y === EYE_ROW || y === MOUTH_ROW ? '' : bRuns(r, y))).join('')
const hat = B_BASE.slice(0, HAT).map((r, y) => bRuns(r, y)).join('')
const eyes = `<g>${bRuns(B_BASE[EYE_ROW] ?? '', EYE_ROW)}${show('1;0;1', '4s', ' keyTimes="0;0.93;0.97"')}</g>` +
`<g opacity="0">${bRuns(B_BLINK, EYE_ROW)}${show('0;1;0', '4s', ' keyTimes="0;0.93;0.97"')}</g>`
const order = [0, 3, 1, 3, 2, 3, 1, 0]
const mouth = talking
? B_MOUTHS.map((m, i) => `<g opacity="0">${bRuns(m, MOUTH_ROW)}${show(order.map(o => (o === i ? 1 : 0)).join(';'), '0.9s')}</g>`).join('')
: bRuns(B_MOUTHS[0] ?? '', MOUTH_ROW)
// the amber beacon on top of the hard hat: flashing while at work, dim when idle
const beacon = talking
? `<rect x="7" y="1" width="2" height="1" fill="#ff7a1a"><animate attributeName="fill" values="#ff7a1a;#ffe066;#ff7a1a" dur="0.5s" calcMode="discrete" repeatCount="indefinite"/></rect>`
: `<rect x="7" y="1" width="2" height="1" fill="#a85a20"/>`
const bob = talking
? '<animateTransform attributeName="transform" type="translate" values="0 0;0 -0.6;0 0;0 -0.3" dur="0.45s" calcMode="discrete" repeatCount="indefinite"/>'
: ''
// his pointing hand, jabbing at this and that the way Merlin waves his wand
let hand = ''
if (withHand && talking) {
hand = `<g><rect x="15" y="12" width="2" height="3" fill="#3a6ea5"/><rect x="14" y="9" width="4" height="3" fill="#f7c496"/>` +
`<rect x="14" y="11" width="4" height="1" fill="#d6966e"/><rect x="17" y="5" width="1" height="4" fill="#f7c496"/><rect x="18" y="6" width="1" height="3" fill="#d6966e"/>` +
`<animateTransform attributeName="transform" type="rotate" values="0 16 14;-14 16 14;-14 16 14;8 16 14;8 16 14;-4 16 14;16 16 14;16 16 14;0 16 14" ` +
`keyTimes="0;0.1;0.25;0.35;0.5;0.6;0.7;0.85;1" dur="2.2s" repeatCount="indefinite"/>` +
`<animateTransform attributeName="transform" type="translate" values="0 0;0.6 -0.5;0 0" dur="0.35s" additive="sum" repeatCount="indefinite"/></g>`
}
const vbw = withHand ? WAND_VB_W : 16
const wiggle = talking
? '<animateTransform attributeName="transform" type="rotate" values="0 8 7;-7 8 7;0 8 7;7 8 7;0 8 7" dur="0.7s" repeatCount="indefinite"/>'
: ''
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1 ${vbw} 17" shape-rendering="crispEdges"><g>${body}<g>${hat}${beacon}${wiggle}</g>${eyes}${mouth}${bob}</g>${hand}</svg>`
}
const BOB_SVG = { idle: bobSvg(false), talking: bobSvg(true) }
const BOB_BAND_SVG = { idle: bobSvg(false, true), talking: bobSvg(true, true) }

const rnd = (lo: number, hi: number) => lo + Math.random() * (hi - lo)
const pickOf = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)]!
const rc = (x: number, y: number, w: number, h: number, c: string, extra = '') =>
`<path d="M${+x.toFixed(2)} ${+y.toFixed(2)}h${+w.toFixed(2)}v${+h.toFixed(2)}h${-w.toFixed(2)}z" fill="${c}"${extra}/>`
const an = (attr: string, values: string, dur: number | string, extra = '') =>
`<animate attributeName="${attr}" values="${values}" dur="${dur}s"${extra} repeatCount="indefinite"/>`
const mv = (values: string, dur: number | string, extra = '') =>
`<animateTransform attributeName="transform" type="translate" values="${values}" dur="${dur}s"${extra} repeatCount="indefinite"/>`
const rot = (values: string, dur: number | string, extra = '') =>
`<animateTransform attributeName="transform" type="rotate" values="${values}" dur="${dur}s"${extra} repeatCount="indefinite"/>`
const late = () => ` begin="-${rnd(0, 40).toFixed(1)}s"`

const SKYLINE_Y = 19, ROAD_Y = 20, CURB_Y = 26, GY = 31.4
const LOT0 = SCENE_W - 178, LOT1 = SCENE_W - 4, SAND0 = 2 // the sand runs on to the left edge, under Bob
// the city: daytime sky, a simple skyline, a street with cars both ways, and the sandy lot in front
function cityBase(): string {
let out = rc(0, 0, SCENE_W, SCENE_H, '#4f9ee0')
;['#4f9ee0', '#5aa5e3', '#66ade6', '#74b5e9', '#82bdec', '#91c6ef', '#a1cff2', '#b2d8f4', '#c4e1f6'].forEach((c, i) =>
out += rc(0, 9 + i * 1.25, SCENE_W, 1.3, c))
out += `<defs><pattern id="w1" width="2" height="2" patternUnits="userSpaceOnUse">${rc(0.5, 0.5, 1, 1, '#e3f1fb')}</pattern>` +
`<pattern id="w2" width="3" height="2" patternUnits="userSpaceOnUse">${rc(0.5, 0.5, 2, 1, '#dcecf7')}</pattern>` +
`<pattern id="gl" width="2" height="2.4" patternUnits="userSpaceOnUse">${rc(0.25, 0.3, 1.5, 1.8, '#cfe8f8')}</pattern>` +
`<pattern id="bw" width="3" height="2.5" patternUnits="userSpaceOnUse">${rc(0.7, 0.6, 1.6, 1.3, '#d7ecf7')}</pattern></defs>`
const sx = SCENE_W - 235
out += `<g shape-rendering="geometricPrecision"><circle cx="${sx}" cy="10" r="5" fill="#fff6c4" opacity="0.25"/><circle cx="${sx}" cy="10" r="3" fill="#fff2a8"/></g>`
for (let i = 0; i < 9; i++) {
const d = rnd(240, 420), y = Math.floor(rnd(7, 15)), w = Math.round(rnd(6, 12))
out += `<g fill="#ffffff" opacity="0.9">${rc(-w / 2, y, w, 1, '#fff')}${rc(-w / 2 + 2, y - 1, w - 4, 1, '#fff')}${mv(`-20 0;${SCENE_W + 20} 0`, d.toFixed(0), late())}</g>`
}
for (let x = 0; x < SCENE_W; ) {
const w = Math.round(rnd(7, 16)), h = Math.round(rnd(5, 12)), c = pickOf(['#8ea6bd', '#a3b4c6', '#7d93ab', '#b5c2cf', '#98a8b0', '#c4b9a8'])
out += rc(x, SKYLINE_Y - h, w, h, c) + rc(x + 1, SKYLINE_Y - h + 1, w - 2, h - 2, `url(#${pickOf(['w1', 'w2'])})`, ' opacity="0.55"')
if (Math.random() < 0.25) out += rc(x + w / 2, SKYLINE_Y - h - 2, PX, 2, '#6b7a8a')
x += w + Math.round(rnd(0, 2))
}
out += rc(0, SKYLINE_Y, SCENE_W, 1, '#c9c3b8') + rc(0, ROAD_Y, SCENE_W, CURB_Y - ROAD_Y, '#565b64')
out += `<line x1="0" y1="${ROAD_Y + 2.9}" x2="${SCENE_W}" y2="${ROAD_Y + 2.9}" stroke="#f2d24b" stroke-width="${PX}" stroke-dasharray="2 2"/>`
const cols = ['#d64545', '#3d7be0', '#f2c230', '#f4f4f4', '#4caf7a', '#8a5bd6', '#f28c38', '#2c2c3a', '#5fc9d6']
for (const [lane, dir] of [[ROAD_Y + 0.5, 1], [ROAD_Y + 3.4, -1]] as [number, number][]) {
for (let i = 0; i < 7; i++) {
const r = Math.random(), bus = r < 0.12, semi = r > 0.9, c = bus ? '#f2b632' : pickOf(cols), L = bus ? 8 : semi ? 11 : 5
const car = bus
? rc(0, 0, L, 1.7, c) + rc(0.5, 0.3, L - 1.6, 0.6, 'url(#w1)') + rc(L - 0.9, 0.3, 0.6, 0.6, '#bfe3f5')
: semi ? rc(0, -0.4, 8, 1.9, '#f4f4f4') + rc(7.9, 1.2, 0.6, 0.3, '#1d1d24') + rc(8.4, 0.1, 2.6, 1.6, c) + rc(9.9, 0.35, 0.8, 0.55, '#bfe3f5') + rc(5.6, 1.5, 1, 0.6, '#1d1d24')
: rc(1, 0, 2.6, 0.8, c) + rc(1.3, 0.15, 0.9, 0.55, '#bfe3f5') + rc(2.4, 0.15, 0.9, 0.55, '#bfe3f5') + rc(0, 0.7, L, 1, c)
const body = car + rc(0.7, 1.5, 1, 0.6, '#1d1d24') + rc(L - 1.7, 1.5, 1, 0.6, '#1d1d24') + rc(L - 0.3, 1, 0.3, 0.3, '#fff6b0')
const d = (SCENE_W + 20) / rnd(14, 26) * (semi ? 1.6 : 1)
const from = dir > 0 ? -10 : SCENE_W + 10, to = dir > 0 ? SCENE_W + 10 : -10
out += `<g>${dir > 0 ? body : `<g transform="scale(-1 1)">${body}</g>`}${mv(`${from} ${lane};${to} ${lane}`, d.toFixed(1), ` begin="-${rnd(0, d).toFixed(1)}s"`)}</g>`
}
}
// a rare guest: a steel wedge pickup that rolls by about once every 3 minutes
const tr = `<path d="M0 1.2L4.7 -0.7L6.6 1.1V1.8H0z" fill="#b9bec6"/><path d="M3.1 0.55L4.7 -0.1L5.7 0.75z" fill="#28313d"/>` +
rc(0.6, 1.3, 1.4, 0.9, '#1d1d24') + rc(4.5, 1.3, 1.4, 0.9, '#1d1d24') + rc(6.2, 1.2, 0.4, 0.25, '#fff6b0')
out += `<g>${tr}<animateTransform attributeName="transform" type="translate" values="-10 ${ROAD_Y + 0.6};${SCENE_W + 10} ${ROAD_Y + 0.6};${SCENE_W + 10} ${ROAD_Y + 0.6}" keyTimes="0;0.08;1" dur="180s" begin="-${rnd(110, 170).toFixed(1)}s" repeatCount="indefinite"/></g>`
out += rc(0, CURB_Y, SCENE_W, 0.5, '#9a958c') + rc(0, CURB_Y + 0.5, SCENE_W, SCENE_H, '#cfc8bb')
out += rc(SAND0, CURB_Y + 1, LOT1 - SAND0, SCENE_H, '#e3c47e')
for (let i = 0; i < 200; i++) out += rc(Number(snap(rnd(SAND0, LOT1))), Number(snap(rnd(CURB_Y + 1.3, SCENE_H))), PX, PX, pickOf(['#c9a663', '#f0d79c']))
for (const x of [SAND0, LOT1 - 2]) for (let k = 0; k < 3; k++) out += rc(x + k * 0.67, CURB_Y + 1.3, 0.67, 0.6, k % 2 ? '#fff' : '#ff7a1a')
out += rc(LOT0 + 36, GY - 0.9, 7, 0.45, '#c0582c') + rc(LOT0 + 36, GY - 0.45, 7, 0.45, '#9c4420')
out += rc(LOT0 + 150, GY - 1.2, 4, 1.2, '#b5654a') + rc(LOT0 + 150, GY - 0.3, 4, 0.3, '#8a5a2b')
return out
}
const cityNow = live(cityBase)

// the crew: little men in hard hats, drawn in screen pixels
const MPAL: Record<string, string> = { h: '#ffc21a', s: '#f2b98c', v: '#ff7a1a', g: '#f4f4f4', b: '#2f5d9a', k: '#2a2a35' }
const MAN_TOP = ['.hhh.', 'hhhhh', '.sss.', '.sss.', 'vvvvv', 'svgvs', '.vvv.', '.bbb.']
const LEGS = [['.b.b.', '.b.b.', 'kk.kk'], ['.b.b.', 'b...b', 'k...k']]
const MAN_H = 11 * PX
const MAN_STILL = art(MAN_TOP, MPAL, PX) + art(LEGS[0]!, MPAL, PX, 8)
const MAN_RUN = art(MAN_TOP, MPAL, PX) + `<g>${art(LEGS[0]!, MPAL, PX, 8)}${an('opacity', '1;0', 0.28, ' calcMode="discrete"')}</g>` +
`<g opacity="0">${art(LEGS[1]!, MPAL, PX, 8)}${an('opacity', '0;1', 0.28, ' calcMode="discrete"')}</g>`
const TOOLS = {
shovel: rc(1.7, 0.4, PX, 3, '#8a5a2b') + rc(1.5, 3.1, 0.7, 0.5, '#8c8f9e'),
hammer: `<g transform="translate(1.6 1.9)"><g>${rc(0, -1.2, PX, 1.2, '#8a5a2b')}${rc(-0.33, -1.5, 1, 0.5, '#8c8f9e')}${rot('-70;25;-70', 0.32)}</g></g>`,
drill: `<g>${rc(1.5, 1.6, 1.1, 0.55, '#4a4f6a')}${rc(2.6, 1.75, 0.7, PX, '#c9cfe0')}${rect3(3.3, 1.7)}${mv('0 0;0.12 0;0 0.1;0 0', 0.12)}</g>`,
plank: rc(-1.6, -0.5, 5, 0.4, '#c49a6c'),
bricks: rc(-0.2, -0.9, 2, 0.8, '#b5654a') + rc(-0.2, -0.5, 2, PX / 2, '#8f4a35'),
}
function rect3(x: number, y: number): string {
return `<g>${rc(x, y, PX, PX, '#ffe066')}${rc(x + 0.4, y - 0.3, PX, PX, '#fff')}${rc(x + 0.3, y + 0.4, PX, PX, '#ff9a3a')}${an('opacity', '1;0;1', 0.2, ' calcMode="discrete"')}</g>`
}
const stand = (x: number, tool = '') => manAt(x, `<g>${MAN_STILL}${tool}${mv('0 0;0 -0.33;0 0', rnd(1.6, 2.6).toFixed(2), ` calcMode="discrete" begin="-${rnd(0, 2).toFixed(2)}s"`)}</g>`)
const manAt = (x: number, inner: string) => `<g transform="translate(${x.toFixed(2)} ${(GY - MAN_H).toFixed(2)})">${inner}</g>`

// the machines: a tower crane and an excavator, parked when idle, busy when working
function machines(active: boolean): string {
const M = LOT0 + 52, JY = 10, J0 = LOT0 + 38, J1 = LOT0 + 92, steel = '#f2b632'
let out = rc(M, JY, 0.4, GY - JY, steel) + rc(M + 1.6, JY, 0.4, GY - JY, steel) + rc(M - 1, GY - 0.6, 4, 0.6, '#6b6f7a')
let zig = `M ${M} ${GY}`
for (let y = GY, s = 1; y > JY + 1; y -= 1.5, s ^= 1) zig += ` L ${s ? M + 2 : M} ${y - 1.5}`
out += `<path d="${zig}" fill="none" stroke="${steel}" stroke-width="${PX}" shape-rendering="geometricPrecision"/>`
out += rc(J0, JY - 0.7, J1 - J0, 0.7, steel) + rc(J0, JY - 0.3, J1 - J0, PX, '#c98f1c') + rc(J0, JY, 4, 1.6, '#6b6f7a') + rc(M - 0.6, JY, 2.5, 1.6, '#e8a92a') + rc(M + 0.9, JY + 0.3, 0.8, 0.7, '#bfe3f5')
out += `<path d="M ${J0 + 2} ${JY - 0.7} L ${M + 1} ${JY - 3.5} L ${J1 - 2} ${JY - 0.7}" fill="none" stroke="#c98f1c" stroke-width="${PX}" shape-rendering="geometricPrecision"/>`
out += `<rect x="${M + 0.8}" y="${JY - 4}" width="${PX * 2}" height="${PX * 2}" fill="#ff3b30">${an('opacity', '1;0.15;1', 1.4, ' calcMode="discrete"')}</rect>`
const hx = [J1 - 10, LOT0 + 40, LOT0 + 40, J1 - 10, J1 - 10]
const hy = [JY + 3, JY + 3, GY - 2.6, JY + 3, JY + 6]
if (active) {
const kt = ' keyTimes="0;0.25;0.45;0.7;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"'
const xs = hx.map(v => `${v} 0`).join(';')
out += `<g shape-rendering="geometricPrecision"><rect x="${-PX / 2}" y="${JY}" width="${PX}" height="2" fill="#20223a">${an('height', hy.map(v => (v - JY).toFixed(1)).join(';'), 6, kt)}</rect>` +
`<g>${rc(-0.5, 0, 1, PX * 2, '#5c6178')}${rc(-3, PX * 2, 6, 0.6, '#c0582c')}${an('opacity', '0;0;1;1;1', 6, ' keyTimes="0;0.25;0.45;0.7;1" calcMode="discrete"')}${mv(hy.map(v => `0 ${v}`).join(';'), 6, kt)}</g>${mv(xs, 6, kt)}</g>`
} else out += `<g shape-rendering="geometricPrecision">${rc(J1 - 10 - PX / 2, JY, PX, 2, '#20223a')}${rc(J1 - 10.5, JY + 2, 1, PX * 2, '#5c6178')}</g>`
// excavator facing right
const X = LOT0 + 6, Y = GY
const arm = `<path d="M ${X + 5} ${Y - 2.6} L ${X + 9} ${Y - 6} L ${X + 11.5} ${Y - 2.4}" fill="none" stroke="#e0a21c" stroke-width="0.8" stroke-linejoin="round"/>` +
`<path d="M ${X + 10.6} ${Y - 2.6} l 1.8 0 l -0.4 1.2 l -1.2 0 z" fill="#3a3a44"/>`
const ex = rc(X, Y - 1, 7, 1, '#3a3a44') + rc(X + 0.3, Y - 0.7, 6.4, 0.4, '#5c6178') + rc(X + 0.5, Y - 3.6, 4.5, 2.6, '#f2b632') +
rc(X + 3, Y - 3.3, 1.6, 1.3, '#bfe3f5') + rc(X + 0.5, Y - 1.6, 4.5, 0.4, '#c98f1c') +
`<g shape-rendering="geometricPrecision">${arm}${active ? rot(`0 ${X + 5} ${Y - 2.6};-14 ${X + 5} ${Y - 2.6};10 ${X + 5} ${Y - 2.6};0 ${X + 5} ${Y - 2.6}`, 2.4) : ''}</g>`
out += `<g>${ex}${active ? mv('0 0;3 0;3 0;0 0', 9) : ''}</g>`
out += `<path d="M ${X + 13} ${GY} q 3 -3.2 6 0 z" fill="#a8743f" shape-rendering="geometricPrecision"/>`
return out
}

// a structure that rises from the ground: its frame climbs first, then the walls follow
function rise(id: string, x: number, w: number, h: number, frame: string, skin: string, T: number): string {
const clip = (k: string, a: number, b: number) => {
const kt = ` keyTimes="0;${a};${b};0.96;1"`
return `<clipPath id="${id}${k}"><rect x="${x - 2}" y="${GY}" width="${w + 4}" height="0">` +
an('y', `${GY};${GY};${GY - h};${GY - h};${GY}`, T, kt) + an('height', `0;0;${h};${h};0`, T, kt) + '</rect></clipPath>'
}
const edge = `<g>${rc(x - 0.3, GY - 0.4, w + 0.6, 0.4, '#ff9a3a')}${rect3(x + rnd(1, w - 2), GY - 0.6)}${rect3(x + rnd(1, w - 2), GY - 0.7)}` +
mv(`0 0;0 0;0 ${-h};0 ${-h};0 0`, T, ' keyTimes="0;0.02;0.55;0.96;1"') + an('opacity', '1;1;1;0;0', T, ' keyTimes="0;0.02;0.55;0.6;1" calcMode="discrete"') + '</g>'
return `<defs>${clip('f', 0.02, 0.55)}${clip('s', 0.18, 0.85)}</defs><g clip-path="url(#${id}f)">${frame}</g><g clip-path="url(#${id}s)">${skin}</g>${edge}`
}
function crewWork(): string {
let out = machines(true)
// an office tower, a house and a brick block
const A = LOT0 + 64, AW = 18, AH = 19
let fa = ''
for (let c = 0; c <= AW; c += 4.5) fa += rc(A + Math.min(c, AW - 0.5), GY - AH, 0.5, AH, '#c0582c')
for (let f = 0; f <= AH; f += 2.4) fa += rc(A, GY - Math.min(f + 0.4, AH), AW, 0.4, '#c0582c')
const sa = rc(A, GY - AH, AW, AH, '#6f9fc4') + rc(A, GY - AH, AW, AH, 'url(#gl)') + rc(A - 0.3, GY - AH, AW + 0.6, 0.6, '#4f6f8c')
const B = LOT0 + 99, BW = 14, BH = 12
let fb = rc(B, GY - 8, BW, 0.4, '#c49a6c')
for (let c = 0; c <= BW; c += 1.75) fb += rc(B + Math.min(c, BW - 0.4), GY - 8, 0.4, 8, '#c49a6c')
fb += `<path d="M ${B - 1} ${GY - 8} L ${B + BW / 2} ${GY - BH} L ${B + BW + 1} ${GY - 8}" fill="none" stroke="#c49a6c" stroke-width="0.4" shape-rendering="geometricPrecision"/>`
const sb = rc(B, GY - 8, BW, 8, '#efe2c4') + rc(B + 2, GY - 6, 3, 2.4, '#9fd0ef') + rc(B + 9, GY - 6, 3, 2.4, '#9fd0ef') + rc(B + 6, GY - 3.6, 2.2, 3.6, '#8a5a2b') +
`<path d="M ${B - 1.2} ${GY - 7.8} L ${B + BW / 2} ${GY - BH} L ${B + BW + 1.2} ${GY - 7.8} Z" fill="#c4473a" shape-rendering="geometricPrecision"/>`
const C = LOT0 + 128, CW = 13, CH = 14
let fc = ''
for (let c = 0; c <= CW; c += 3.25) fc += rc(C + Math.min(c, CW - 0.6), GY - CH, 0.6, CH, '#9aa0a8')
for (let f = 0; f <= CH; f += 2.5) fc += rc(C, GY - Math.min(f + 0.5, CH), CW, 0.5, '#9aa0a8')
const scc = rc(C, GY - CH, CW, CH, '#b5654a') + rc(C, GY - CH, CW, CH, 'url(#bw)') + rc(C - 0.3, GY - CH, CW + 0.6, 0.6, '#8f4a35')
for (let x = LOT0 - 40, k = 0; x > 0; x -= 44, k++) {
const w = rnd(14, 22), h = rnd(3, 4.6), wood = k % 2 ? '#c49a6c' : '#9aa0a8'
let f = ''
for (let c = 0; c <= w; c += 2) f += rc(x + Math.min(c, w - 0.4), GY - h, 0.4, h, wood)
out += rise('l' + k, x, w, h, f, k % 2 ? f + rc(x, GY - h, w, 0.5, wood) + rc(x, GY - h / 2, w, 0.5, wood) : rc(x, GY - h, w, h, '#b5654a') + rc(x, GY - h, w, h, 'url(#bw)'), rnd(12, 20))
for (let j = 0; j < 3; j++) {
const run = rnd(3, 9)
out += manAt(x + rnd(-4, w), `<g>${MAN_RUN}${TOOLS[pickOf(['hammer', 'drill', 'plank', 'bricks'] as const)]}${mv(`0 0;${run.toFixed(1)} 0;0 0`, (run / 2.5 + 0.3).toFixed(2), ` begin="-${rnd(0, 2).toFixed(2)}s"`)}</g>`)
}
}
out += rise('sa', A, AW, AH, fa, sa, 34) + rise('sb', B, BW, BH, fb, sb, 22) + rise('sc', C, CW, CH, fc, scc, 28)
// dust puffs
for (let i = 0; i < 20; i++) {
const d = rnd(1.2, 2.2).toFixed(2), b = ` begin="-${rnd(0, 2).toFixed(2)}s"`
out += `<circle cx="${rnd(SAND0 + 4, LOT1 - 4).toFixed(1)}" cy="${(GY - 0.3).toFixed(1)}" r="0.3" fill="#d9c79f" shape-rendering="geometricPrecision">` +
an('r', '0.3;1.6', d, b) + an('opacity', '0.8;0', d, b) + '</circle>'
}
// the crew, running about with hammers, drills, planks and bricks
const jobs: (keyof typeof TOOLS)[] = ['hammer', 'drill', 'plank', 'hammer', 'bricks', 'drill', 'hammer', 'plank', 'shovel']
jobs.forEach((t, i) => {
const x = LOT0 + 20 + i * 16 + rnd(-3, 3), run = t === 'plank' || t === 'bricks' || t === 'shovel' ? rnd(6, 12) : rnd(0.5, 2)
const d = (run / rnd(4, 7) * 2 + 0.3).toFixed(2)
out += manAt(x, `<g>${MAN_RUN}${TOOLS[t]}${mv(`0 0;${run.toFixed(1)} 0;0 0`, d, ` begin="-${rnd(0, 2).toFixed(2)}s"`)}</g>`)
})
return out
}
function crewIdle(): string {
let out = machines(false)
for (let i = 0; i < 7; i++) {
out += stand(LOT0 + 70 + i * 7, i % 2 ? TOOLS.shovel : '')
}
for (let x = LOT0 - 30; x > 0; x -= 44) {
out += rc(x - 6, GY - 0.6, 5, 0.6, '#c0582c') + stand(x) + stand(x + 5, TOOLS.shovel) + stand(x + 10)
}
return out
}
const bobScene = (working: boolean): Scene => ({
sky: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_W} ${SCENE_H}" preserveAspectRatio="xMaxYMax slice" shape-rendering="crispEdges">${cityNow()}${working ? crewWork() : crewIdle()}</svg>`,
fly: working
? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FLY_W} ${FLY_H}">` + Array.from({ length: 6 }, (_, i) => {
const d = rnd(1.4, 2.2).toFixed(2), b = ` begin="${(i * 0.4).toFixed(2)}s"`, y = rnd(2.5, 6.5)
return `<path d="M 0 ${(y - 1).toFixed(1)} l 1.2 1 l -1.2 1" fill="none" stroke="${pickOf(['#ff7a1a', '#ffc21a', '#ffffff'])}" stroke-width="0.6" opacity="0">` +
mv(`0 0;${rnd(50, 110).toFixed(0)} 0`, d, b) + an('opacity', '1;1;0', d, ` keyTimes="0;0.6;1"${b}`) + '</path>'
}).join('') + '</svg>'
: EMPTY_FLY,
})
// ---------- Captain Doug: a swaggering, smirking starship captain out in deep space ----------
const NOVA_SAY = [
'set a course… for the ANSWER!',
'shields up. coffee… on.',
'red alert… someone touched… my code!',
'engage… the… hyperdrive!',
'full power… to the… thinking engines!',
'we will… compile… or die trying!',
'this… is… a job… for Doug!',
'brace yourselves… for… brilliance!',
'warp speed… to the… solution!',
'hold my… space coffee!',
'aim… for… the stars!',
'no answer… escapes… Captain Doug!',
'ready… the… lasers!',
'trust me… I am… a captain!',
'hair: perfect. course: set. GO!',
'Doug… out!',
]
const NOVA_IDLE = ['*smirks*', '*strikes a heroic pose*', '*sips space coffee*', 'awaiting orders, admiral', '*fixes hair in the visor*']
const NOVA_TAPE = ['#5ff2ff', '#ffffff', '#7dff9a', '#5ff2ff']

const NPAL: Record<string, string> = {
k: '#222034', s: '#f7c496', S: '#d6966e', h: '#7a4a26', H: '#a8703f', t: '#e0782a', T: '#b35a1c', g: '#ffd640', w: '#ffffff', m: '#8c8f9e', r: '#dc322f',
}
const N_BASE = [
'................',
'................',
'.....kkkkkk.....',
'...kkhhhhhhkk...',
'..khhhHHhhhhhk..',
'..khhHHhhhhhhk..',
'..khhhhsshhhhk..',
'..khkksssskkhk..',
'.mkssssssssssk..',
'.mkskksssskksk..',
'.mkssssSSssssk..',
'..kmsssssssksk..',
'..kmmssskkkksk..',
'...kssssssssk...',
'..ktTkgkkkkTtk..',
'.kttgggttttttTk.',
]
const N_BLINK = '.mksSSssssSSsk..'
const N_MOUTHS = ['..kmmssskkkksk..'] // at rest: a lopsided smirk
// talking: no smirk, just a straight mouth opening and closing
const N_TALK = ['..kmmskkkksssk..', '..kmmkrrrrkssk..', '..kmmskrrksssk..']
const N_ROW11 = '..kmsssssssssk..'
function novaSvg(talking: boolean, withHand = false): string {
const nr = (row: string, y: number) => art([row], NPAL, 1, y)
const body = N_BASE.map((r, y) => (y === EYE_ROW || y === MOUTH_ROW ? '' : nr(talking && y === 11 ? N_ROW11 : r, y))).join('')
const eyes = `<g>${nr(N_BASE[EYE_ROW] ?? '', EYE_ROW)}${show('1;0;1', '4s', ' keyTimes="0;0.93;0.97"')}</g>` +
`<g opacity="0">${nr(N_BLINK, EYE_ROW)}${show('0;1;0', '4s', ' keyTimes="0;0.93;0.97"')}</g>`
const order = [0, 1, 2, 1, 0, 2, 1, 0]
const mouth = talking
? N_TALK.map((m, i) => `<g opacity="0">${nr(m, MOUTH_ROW)}${show(order.map(o => (o === i ? 1 : 0)).join(';'), '0.9s')}</g>`).join('')
: nr(N_MOUTHS[0] ?? '', MOUTH_ROW)
// the headset light: blinking red and green on the radio, dark when idle; the cap badge glints
const light = `<rect x="4" y="12" width="1" height="1" fill="${talking ? '#ff4040' : '#5a2a2a'}">${talking ? an('fill', '#ff4040;#40ff70', 0.6, ' calcMode="discrete"') : ''}</rect>`
const glint = talking ? `<rect x="5" y="15" width="1" height="1" fill="#ffffff">${an('opacity', '1;0;0;1', 0.8, ' calcMode="discrete"')}</rect>` : ''
// the ship shudders under him at warp
const shake = talking ? mv('0 0;0.3 -0.3;-0.3 0;0 0.3;0 0', 0.3, ' calcMode="discrete"') : ''
// at warp a steering wheel rises in front of him, and he swings it back and forth
let hand = ''
if (talking) {
const spokes = [0, 120, 240].map(d => `<line x1="0" y1="0" x2="${(2.2 * Math.sin((d * Math.PI) / 180)).toFixed(2)}" y2="${(-2.2 * Math.cos((d * Math.PI) / 180)).toFixed(2)}" stroke="#8c95ad" stroke-width="0.5"/>`).join('')
hand = `<g shape-rendering="geometricPrecision" transform="translate(8 15.8)">` +
`<g><circle r="2.4" fill="none" stroke="#5c6178" stroke-width="0.7"/><circle r="2.4" fill="none" stroke="#aab3c5" stroke-width="0.3"/>${spokes}` +
`<circle r="0.7" fill="#3a4060"/><circle r="0.3" fill="#5ff2ff">${an('opacity', '1;0.3;1', 0.8)}</circle>` +
`<rect x="-2.9" y="-0.5" width="0.9" height="1" fill="#5ff2ff"/><rect x="2" y="-0.5" width="0.9" height="1" fill="#5ff2ff"/>` +
rot('-28;24;-12;30;-28', 2.4, ' calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1"') + '</g></g>'
}
const vbw = withHand ? WAND_VB_W : 16
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1 ${vbw} 17" shape-rendering="crispEdges"><g>${body}${eyes}${mouth}${light}${glint}${shake}</g>${hand}</svg>`
}
const NOVA_SVG = { idle: novaSvg(false), talking: novaSvg(true) }
const NOVA_BAND_SVG = { idle: novaSvg(false, true), talking: novaSvg(true, true) }

// chase cam: we ride just behind the captain's ship, looking ahead to a vanishing point
const VX = SCENE_W - 120, VY = 17
const SPAL: Record<string, string> = { k: '#3a4060', w: '#dfe5ef', W: '#aab3c5', n: '#1a1d33', r: '#e8483c', a: '#8a7f74', A: '#6b625a', d: '#3e3833' }
const SU = 3 * PX
// the ship seen from behind: a tail fin, wide wings with red tips and two engines facing us
const SHIP_BACK = art([
'..........kk..........',
'.........kWWk.........',
'.........kWWk.........',
'......kkkwwwwkkk......',
'rkkkkkkwwwwwwwwkkkkkkr',
'rWWWWWWwnnwwnnwWWWWWWr',
'.kkkkkkwnnwwnnwkkkkkk.',
'.......kwwwwwwk.......',
'........kkkkkk........',
], SPAL, SU)
const ESCORT = art(['...kk...', 'k.kwwk.k', 'rkwnnwkr', '..kkkk..'], SPAL, 2 * PX)
const ROCK = art(['.ddd..', 'daaAd.', 'daAaad', 'daaaAd', '.dddd.'], SPAL, 0.6)
// an engine seen from behind: a glowing nozzle and a soft halo, flaring at warp
const engine = (x: number, y: number, w: number, hot: boolean) =>
`<g shape-rendering="geometricPrecision"><circle cx="${x + w / 2}" cy="${y + w / 2}" r="${(w * (hot ? 0.9 : 0.8)).toFixed(2)}" fill="#5ff2ff" opacity="0.3">${an('r', hot ? `${(w * 0.9).toFixed(2)};${(w * 1.2).toFixed(2)};${(w * 0.9).toFixed(2)}` : `${(w * 0.8).toFixed(2)};${w.toFixed(2)};${(w * 0.8).toFixed(2)}`, hot ? 0.2 : 1.6)}</circle></g>` +
`<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="#5ff2ff">${an('fill', hot ? '#5ff2ff;#ffffff' : '#3fb6c0;#5ff2ff', hot ? 0.12 : 1.6, ' calcMode="discrete"')}</rect>`
const ease = ' calcMode="spline" keySplines="0.75 0 1 1"'
// something flying out from the vanishing point toward us, speeding up and growing as it comes
function outward(inner: string, ang: number, r0: number, dur: number, grow: number): string {
const c = Math.cos(ang), s = Math.sin(ang), d = dur.toFixed(2), b = ` begin="-${rnd(0, dur).toFixed(2)}s"`
return `<g>${inner}${mv(`${(c * r0).toFixed(1)} ${(s * r0 * 0.3).toFixed(1)};${(c * 270).toFixed(0)} ${(s * 42).toFixed(0)}`, d, ease + b)}` +
`<animateTransform attributeName="transform" type="scale" values="0.3;${grow}" dur="${d}s" additive="sum"${ease}${b} repeatCount="indefinite"/>` +
an('opacity', '0;1;1', d, ` keyTimes="0;0.25;1"${b}`) + '</g>'
}
// a warp streak: a line racing out along its ray, stretching as it goes
function streak(ang: number, dur: number): string {
const ex = Math.cos(ang) * 270, ey = Math.sin(ang) * 42, a = (Math.atan2(ey, ex) * 180) / Math.PI, R = Math.hypot(ex, ey)
const d = dur.toFixed(2), b = ` begin="-${rnd(0, dur).toFixed(2)}s"`
return `<g transform="rotate(${a.toFixed(1)})"><g>${rc(0, -PX / 2, rnd(10, 34), PX, pickOf(['#ffffff', '#bfefff', '#5ff2ff', '#c9b6ff']))}` +
mv(`2 0;${R.toFixed(0)} 0`, d, ease + b) +
`<animateTransform attributeName="transform" type="scale" values="0.05 1;1.2 1" dur="${d}s" additive="sum"${ease}${b} repeatCount="indefinite"/>` +
an('opacity', '0;1;1', d, ` keyTimes="0;0.3;1"${b}`) + '</g></g>'
}
const star = () => { const s = pickOf([PX, PX, 2 * PX]); return rc(-s / 2, -s / 2, s, s, pickOf(['#ffffff', '#e8ecff', '#bfd0ff', '#ffe8c8'])) }

// deep space: a dark sky, a nebula, faraway twinkling stars and a slow galaxy
function spaceBase(): string {
let out = rc(0, 0, SCENE_W, SCENE_H, '#0a0c22')
;['#0a0c22', '#0d1029', '#111431', '#15173a', '#1a1a42', '#201b49', '#271d4f', '#2f1f55'].forEach((c, i) => out += rc(0, i * 4, SCENE_W, 4.05, c))
out += '<defs><radialGradient id="nb"><stop offset="0" stop-color="#b05cff" stop-opacity="0.45"/><stop offset="1" stop-color="#b05cff" stop-opacity="0"/></radialGradient>' +
'<radialGradient id="nt"><stop offset="0" stop-color="#3fd6e0" stop-opacity="0.4"/><stop offset="1" stop-color="#3fd6e0" stop-opacity="0"/></radialGradient>' +
'<radialGradient id="wc"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="0.3" stop-color="#9ff6ff" stop-opacity="0.5"/><stop offset="1" stop-color="#5ff2ff" stop-opacity="0"/></radialGradient>' +
'<linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c07a"/><stop offset="0.3" stop-color="#e08a5a"/><stop offset="0.5" stop-color="#f2b47c"/><stop offset="0.72" stop-color="#c8684e"/><stop offset="1" stop-color="#a0503e"/></linearGradient>' +
'<radialGradient id="sh" cx="0.25" cy="0.25" r="0.9"><stop offset="0.45" stop-color="#0a0c22" stop-opacity="0"/><stop offset="1" stop-color="#0a0c22" stop-opacity="0.75"/></radialGradient></defs>'
out += '<g shape-rendering="geometricPrecision">'
for (let i = 0; i < 7; i++) out += `<ellipse cx="${rnd(SCENE_W - 380, SCENE_W).toFixed(0)}" cy="${rnd(6, 26).toFixed(0)}" rx="${rnd(14, 34).toFixed(0)}" ry="${rnd(6, 12).toFixed(0)}" fill="url(#${i % 3 ? 'nb' : 'nt'})"/>`
out += '</g>'
out += skyStars(80, SCENE_W, SCENE_H) + popStars(8, SCENE_W, SCENE_H - 2)
out += `<g transform="translate(${SCENE_W - 360} 7)">${skyExtras(200, 12)}</g>`
return out
}
const spaceNow = live(spaceBase)

// the captain's ship from behind, banking gently, or shaking and weaving at warp
function shipBack(hot: boolean): string {
const off = `<g transform="translate(${(-11 * SU).toFixed(2)} ${(-4.5 * SU).toFixed(2)})">${SHIP_BACK}${engine(8 * SU, 5 * SU, 2 * SU, hot)}${engine(12 * SU, 5 * SU, 2 * SU, hot)}</g>`
const moves = hot
? rot('-8;6;-3;8;-8', 3.2) + mv('0 0;0.3 -0.2;-0.3 0.2;0 0.2;0 0', 0.24, ' calcMode="discrete" additive="sum"') +
mv('0 0;-5 1;4 -1;0 0', 6, ' calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" additive="sum"')
: rot('-4;4;-4', 7, ' calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"') + mv('0 0;0 -0.6;0 0', 4, ' calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" additive="sum"')
// at warp both wingtips fire bolts that race away into the distance
const bolts = hot ? [-10, 10].map((x, k) => `<g opacity="0">${rc(-0.5, -PX, 1, 2 * PX, '#ff5050')}` +
mv(`${x} 0;${(-x * 0.1).toFixed(1)} -8;0 -8`, 2.6, ` keyTimes="0;0.25;1" begin="${(k * 1.3).toFixed(1)}s"`) +
`<animateTransform attributeName="transform" type="scale" values="1;0.15;0.15" keyTimes="0;0.25;1" dur="2.6s" additive="sum" begin="${(k * 1.3).toFixed(1)}s" repeatCount="indefinite"/>` +
an('opacity', '1;0', 2.6, ` keyTimes="0;0.25" calcMode="discrete" begin="${(k * 1.3).toFixed(1)}s"`) + '</g>').join('') : ''
return `<g transform="translate(${VX} ${VY + 8})">${bolts}<g>${off}${moves}</g></g>`
}

// idle: cruising toward a far ringed planet and its moon, stars drifting slowly past
function spaceIdle(): string {
let out = `<g shape-rendering="geometricPrecision" transform="translate(${VX + 48} ${VY - 5}) rotate(-14)">` +
`<ellipse rx="7" ry="1.4" fill="none" stroke="#e8c89a" stroke-width="0.5" opacity="0.8"/><circle r="3.6" fill="url(#pl)"/><circle r="3.6" fill="url(#sh)"/>` +
`<path d="M -7 0 A 7 1.4 0 0 0 7 0" fill="none" stroke="#e8c89a" stroke-width="0.5"/></g>` +
`<g shape-rendering="geometricPrecision"><circle cx="${VX - 64}" cy="${VY - 6}" r="1.5" fill="#c9ccd8"/><circle cx="${VX - 64}" cy="${VY - 6}" r="1.5" fill="url(#sh)"/></g>`
out += `<g transform="translate(${VX} ${VY})">`
for (let i = 0; i < 55; i++) out += outward(star(), rnd(0, 2 * Math.PI), rnd(2, 12), rnd(6, 12), 3)
for (let i = 0; i < 2; i++) out += outward(`<g transform="translate(-1.8 -1.5)">${ROCK}</g>`, rnd(0, 2 * Math.PI), 4, rnd(16, 24), 4)
out += '</g>'
return out + shipBack(false)
}

// working: the jump to warp, a glowing tunnel ahead, streaking stars, rocks and two weaving escorts
function spaceWork(): string {
let out = `<g shape-rendering="geometricPrecision"><ellipse cx="${VX}" cy="${VY}" rx="34" ry="12" fill="url(#nt)">${an('rx', '30;40;30', 1.2)}</ellipse>` +
`<circle cx="${VX}" cy="${VY}" r="3" fill="url(#wc)">${an('r', '2.5;4;2.5', 0.6)}</circle></g>`
out += `<g transform="translate(${VX} ${VY})">`
for (let i = 0; i < 100; i++) out += streak(rnd(0, 2 * Math.PI), rnd(0.45, 1.1))
for (let i = 0; i < 30; i++) out += outward(star(), rnd(0, 2 * Math.PI), rnd(1, 6), rnd(0.8, 1.6), 4)
for (let i = 0; i < 3; i++) out += outward(`<g transform="translate(-1.8 -1.5)">${ROCK}</g>`, rnd(0, 2 * Math.PI), 3, rnd(1.4, 2.2), 6)
out += '</g>'
for (const [dx, dy, k] of [[-44, 5, 0], [42, 3, 1]] as [number, number, number][]) {
const d = rnd(4, 6), b = ` begin="${(0.6 + k * 1.1).toFixed(1)}s"`
const bolt = `<g opacity="0">${rc(-0.4, -PX / 2, 0.8, PX, k ? '#7dff9a' : '#ff5050')}${mv(`0 0;${(-dx * 0.95).toFixed(1)} ${(-dy).toFixed(1)};0 0`, 2.2, ` keyTimes="0;0.3;1"${b}`)}` +
`<animateTransform attributeName="transform" type="scale" values="1;0.2;0.2" keyTimes="0;0.3;1" dur="2.2s" additive="sum"${b} repeatCount="indefinite"/>` +
an('opacity', '1;0', 2.2, ` keyTimes="0;0.3" calcMode="discrete"${b}`) + '</g>'
out += `<g transform="translate(${VX + dx} ${VY + dy})">${bolt}<g><g transform="translate(-2.67 -1.33)">${ESCORT}${engine(3 * 2 * PX, 2 * 2 * PX, 2 * 2 * PX, true)}</g>` +
mv(`0 0;${rnd(3, 7).toFixed(1)} ${rnd(-2, 2).toFixed(1)};${rnd(-6, -2).toFixed(1)} ${rnd(-2, 2).toFixed(1)};0 0`, d.toFixed(1), ` calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" begin="-${rnd(0, d).toFixed(1)}s"`) +
rot(`${k ? 6 : -6};${k ? -4 : 4};${k ? 6 : -6}`, rnd(2.5, 3.5).toFixed(1), ' additive="sum"') + '</g></g>'
}
return out + shipBack(true)
}
const novaScene = (working: boolean): Scene => ({
sky: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_W} ${SCENE_H}" preserveAspectRatio="xMaxYMax slice" shape-rendering="crispEdges">${spaceNow()}${working ? spaceWork() : spaceIdle()}</svg>`,
fly: EMPTY_FLY,
})
// ---------- the Pharaoh: a pixel king of the Nile, over a desert of pyramids ----------
const PHARAOH_SAY = [
'by royal decree, an answer approaches!',
'this bug is in de-Nile',
'pyramid scheme, fully approved',
'I sphinx I have it…',
"mummy's the word…",
'reading the hieroglyphs…',
'so it is written, so it shall be coded',
'stack those blocks, scribes!',
'tomb for thought…',
'one more block for the capstone!',
'unwrapping the problem…',
'ankh you for waiting',
'sphinx-ing really hard',
'let it be decreed… answer incoming!',
'the sands of time are on our side',
'built to last a few thousand years',
'the sun is high, the answer is nigh!',
'haul that block, make it shine!',
]
const PHARAOH_IDLE = ['*adjusts headdress*', '*polishes the crook*', '*admires the pyramids*', 'speak, and it shall be built', '*counts the camels*']
const PHARAOH_TAPE = ['#ffd640', '#7fffe8', '#ffffff', '#ffd640']

const PPAL: Record<string, string> = {
k: '#1c1626', s: '#c68a5c', S: '#a06a42', K: '#3a2416', G: '#c8951a', b: '#2449a8', g: '#f2c230', Y: '#ffe680', r: '#c8302a', t: '#2fb6a8', w: '#ffffff',
}
const P_BASE = [
'................',
'.....kkkkkk.....',
'....kbbbbbbk....',
'...kgggYYgggk...',
'..kbbbbYYbbbbk..',
'.kgggggrrgggggk.',
'kbbksssssssskbbk',
'kggksKKssKKskggk',
'kbbksssssssskbbk',
'kggkskksskkskggk',
'kbbksssSSssskbbk',
'kggksssssssskggk',
'kbbksskkkksskbbk',
'kggkksssssskkggk',
'kssGgggkkgggGssk',
'ksGgtYgkkgYtgGsk',
]
const P_BLINK = 'kggksSSssSSskggk'
const P_TALK = ['kbbksskrrksskbbk', 'kbbkskrrrrkskbbk', 'kbbksskkkksskbbk']
function pharaohSvg(talking: boolean, withCrook = false): string {
const pr = (row: string, y: number) => art([row], PPAL, 1, y)
const body = P_BASE.map((r, y) => (y === EYE_ROW || y === MOUTH_ROW ? '' : pr(r, y))).join('')
const eyes = `<g>${pr(P_BASE[EYE_ROW] ?? '', EYE_ROW)}${show('1;0;1', '4s', ' keyTimes="0;0.93;0.97"')}</g>` +
`<g opacity="0">${pr(P_BLINK, EYE_ROW)}${show('0;1;0', '4s', ' keyTimes="0;0.93;0.97"')}</g>`
const order = [0, 1, 2, 1, 0, 2, 1, 0]
const mouth = talking
? P_TALK.map((m, i) => `<g opacity="0">${pr(m, MOUTH_ROW)}${show(order.map(o => (o === i ? 1 : 0)).join(';'), '0.9s')}</g>`).join('')
: pr(P_BASE[MOUTH_ROW] ?? '', MOUTH_ROW)
// the golden cobra on his brow: its eyes and the forehead jewel flash while he works
const cobra = talking
? `<rect x="7" y="5" width="2" height="1" fill="#c8302a">${an('fill', '#c8302a;#ff6a50;#ffffff;#c8302a', 0.8, ' calcMode="discrete"')}</rect>` +
`<rect x="7" y="3" width="1" height="1" fill="#ffffff">${an('opacity', '1;0;0;1', 1.1, ' calcMode="discrete"')}</rect>`
: ''
const bob = talking ? mv('0 0;0 -0.4;0 0;0 -0.2', 0.6, ' calcMode="discrete"') : ''
// the royal crook, blue and gold, held at his side; raised and rocking while he works
let crook = ''
if (withCrook) {
const shaft = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(y => `<rect x="16" y="${y}" width="1" height="1" fill="${y % 2 ? '#2449a8' : '#f2c230'}"/>`).join('')
const hook = [[16, 4], [16, 3], [17, 2], [18, 2], [19, 3], [19, 4]].map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="#f2c230"/>`).join('')
const hand = `<rect x="15" y="10" width="2" height="2" fill="#c68a5c"/><rect x="15" y="11" width="2" height="1" fill="#a06a42"/>`
const glow = talking
? `<g><rect x="17" y="1" width="1" height="1" fill="#ffffff"/><rect x="18" y="1" width="1" height="1" fill="#ffe680"/>` +
an('opacity', '1;0.3;1;0.7', 0.6) + '</g>'
: ''
const sway = talking ? rot('0 16 15;-6 16 15;0 16 15;5 16 15;0 16 15', 1.6, ' calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1"') : ''
crook = `<g>${shaft}${hook}${glow}${hand}${sway}</g>`
}
const vbw = withCrook ? WAND_VB_W : 16
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1 ${vbw} 17" shape-rendering="crispEdges"><g>${body}${eyes}${mouth}${cobra}${bob}</g>${crook}</svg>`
}
const PHARAOH_SVG = { idle: pharaohSvg(false), talking: pharaohSvg(true) }
const PHARAOH_BAND_SVG = { idle: pharaohSvg(false, true), talking: pharaohSvg(true, true) }

// the desert: a hot blue sky, a blazing sun, dunes, three pyramids, palms along the Nile
const DPAL: Record<string, string> = {
c: '#b07a44', C: '#8a5a30', w: '#f4efe2', W: '#d8d0bc', n: '#7a4a26', N: '#5a3418', g: '#2e4a24', G: '#1e3418', t: '#4a3020', s: '#c68a5c', y: '#ffd640', k: '#1c1626', h: '#d9b47a', H: '#b8935a',
}
const CAMEL = [
['.cc.........', 'ccC...cc....', '.c...cccc...', '.cccccccccc.', '..cccccccc..', '..c.c...c.c.', '..c.c...c.c.'],
['.cc.........', 'ccC...cc....', '.c...cccc...', '.cccccccccc.', '..cccccccc..', '...cc..c.c..', '..c..c..c.c.'],
]
const PALM = art(['.g...g.', 'gGg.gGg', '.ggggg.', 'g..t..g', '...t...', '...t...', '..t....', '..t....', '..t....'], DPAL, 0.5)
const BOAT = art(['....w.....', '....ww....', '....wwW...', '....wwwW..', '....wwwwW.', '....k.....', 'nnnnnnnnnn', '.NNNNNNNN.'], DPAL, 0.5)
// the sphinx, turned three-quarters toward us: the flat-topped striped headdress flaring
// to the shoulders round a small face, the paws stretched out in front, the body behind
const SPHINX = art([
'......lllllll...................',
'.....llslslsll..................',
'....lsllllllsA.................',
'....llllllllllA.................',
'..slsakkllkkasAA...............',
'..llalllAAlllaAA...............',
'.lslsllllllllsAA...............',
'.slllllkkkklllAAM..............',
'.lslsallllllasAAMmmmm..........',
'.sllllAalllAllAAMmmmmmmmmm.....',
'....aaaallllaAmmmmmmmmmmmmmA...',
'....aaaaaaaaAAmmmmmmmmmmmmmmA..',
'...aaaaaAaaaaAMmmmmmmmmmmmmmMA.',
'..aaaaaAMaaaaAMMMMmmmmmmmmmMMMA.',
'..aaaaAMMaaaaAMMMMMMMMMMMMMMMMM.',
'..MMMMMM.MMMMMMMMMMMMMMMMMMMMMM.'
], { l: '#eeb47c', a: '#e6a46c', s: '#c4824e', A: '#b8703f', m: '#dc9a62', M: '#9a5638', k: '#6a3420' }, 0.48)
const DESERT_TOP = 23 // the horizon, where the far dunes begin
// the small finished pyramids; the great one is drawn on its own, still being built
const PYRAMIDS: [number, number, number, number][] = [[SCENE_W - 140, 11, 8, 25], [SCENE_W - 46, 9, 6, 26], [SCENE_W - 192, 6, 4, 25], [SCENE_W - 330, 7, 5, 24], [SCENE_W - 312, 5, 3.5, 24]]
const BIG = { cx: SCENE_W - 82, half: 22, h: 16, base: 25, done: 6 } // done: courses already laid
const RAMP0 = BIG.cx - BIG.half - 18 // where the building ramp meets the ground
// a wavy band of sand, drawn as one stepped path
function dune(y0: number, amp: number, f: number, ph: number, color: string, bottom = SCENE_H): string {
let d = `M0 ${bottom}`
for (let x = 0; x <= SCENE_W; x += 2) d += `V${(y0 + amp * Math.sin(x / f + ph) + amp * 0.5 * Math.sin(x / (f * 0.37) + ph * 2)).toFixed(1)}H${x + 2}`
return `<path d="${d}V${bottom}z" fill="${color}"/>`
}
// one course of stone: a sunlit left half and a shaded right half, the top two gold
function course(cx: number, half: number, h: number, base: number, k: number): string {
const w = +(half * (1 - k / h)).toFixed(2), y = base - 1 - k
if (w < 0.4) return ''
const cap = k >= h - 2
return rc(cx - w, y, w, 1, cap ? '#ffd640' : k % 2 ? '#e6a46c' : '#dc9a62') + rc(cx, y, w, 1, cap ? '#d9a820' : k % 2 ? '#9a5638' : '#8e4e32')
}
function pyramid(cx: number, half: number, h: number, base: number, upTo = h): string {
let out = ''
for (let k = 0; k < upTo; k++) out += course(cx, half, h, base, k)
return out
}
function desertBase(): string {
const top = SCENE_H - 27
const stops: [number, number[]][] = [[0, [58, 8, 16]], [0.4, [120, 22, 28]], [0.75, [184, 58, 40]], [1, [232, 122, 72]]]
let out = rc(0, 0, SCENE_W, SCENE_H, '#e2a070')
for (let y = 0; y < DESERT_TOP; y += 0.5) {
const t = y / DESERT_TOP, i = Math.max(1, stops.findIndex(([at]) => at >= t)), [a0, c0] = stops[i - 1]!, [a1, c1] = stops[i]!
const f = (t - a0) / (a1 - a0)
out += rc(0, y, SCENE_W, 0.55, '#' + c0.map((v, k) => Math.round(v + ((c1[k] ?? v) - v) * f).toString(16).padStart(2, '0')).join(''))
}
// the sun, high and blazing, with a soft halo
const sx = SCENE_W - 172, sy = top + 5
out += `<defs><radialGradient id="sun"><stop offset="0" stop-color="#ffd0a0" stop-opacity="0.8"/><stop offset="0.4" stop-color="#ff7a48" stop-opacity="0.3"/><stop offset="1" stop-color="#ff5a30" stop-opacity="0"/></radialGradient></defs>` +
`<g shape-rendering="geometricPrecision"><circle cx="${sx}" cy="${sy}" r="9" fill="url(#sun)">${an('r', '8.5;9.5;8.5', 5)}</circle><circle cx="${sx}" cy="${sy}" r="2.8" fill="#ffe2c0" opacity="0.92"/></g>`
// drifting bands of red haze
for (let i = 0; i < 9; i++) {
const d = rnd(140, 260), y = rnd(top + 1, DESERT_TOP + 1)
out += `<g shape-rendering="geometricPrecision" opacity="${rnd(0.12, 0.25).toFixed(2)}"><ellipse cx="0" cy="${y.toFixed(1)}" rx="${rnd(30, 70).toFixed(0)}" ry="${rnd(1.2, 2.6).toFixed(1)}" fill="${pickOf(['#ff8a60', '#ffb080', '#d04030'])}"/>` +
mv(`-80 0;${SCENE_W + 80} 0`, d.toFixed(0), ` begin="-${rnd(0, d).toFixed(0)}s"`) + '</g>'
}
// a few birds wheeling over the river
for (let i = 0; i < 4; i++) {
const d = rnd(70, 120)
out += `<g><path d="M0 0l1 0.8l1 -0.8" fill="none" stroke="#2a0c10" stroke-width="0.35"/>${mv(`-10 ${rnd(top + 2, top + 10).toFixed(1)};${SCENE_W + 10} ${rnd(top + 2, top + 10).toFixed(1)}`, d.toFixed(0), ` begin="-${rnd(0, d).toFixed(0)}s"`)}` +
`<animateTransform attributeName="transform" type="scale" values="1 1;1 -0.4;1 1" dur="${rnd(0.5, 0.8).toFixed(2)}s" additive="sum" repeatCount="indefinite"/></g>`
}
// far dunes, the pyramids standing on them, then the nearer sand
out += dune(DESERT_TOP, 0.6, 21, 0.4, '#c98660')
for (const [cx, half, h, base] of PYRAMIDS) out += pyramid(cx, half, h, base)
// the sphinx, lying guard at the far right, out on the same line as the pyramids
out += `<g transform="translate(${SCENE_W - 17} ${(25.6 - 16 * 0.48).toFixed(2)})">${SPHINX}</g>`
// a tall obelisk off to the left
const ox = SCENE_W - 236
out += rc(ox - 0.7, 12, 1.4, 13, '#e6a46c') + rc(ox, 12, 0.7, 13, '#9a5638') + rc(ox - 0.7, 11, 1.4, 1, '#ffd640')
return out
}
// the near sand, the river, palms, a boat and a camel caravan, in front of the great pyramid
function desertFront(): string {
let out = dune(25.4, 0.5, 17, 2.1, '#dc9a68')

// the green bank, palms and the river Nile with sunlight glinting on it
out += rc(0, 27.4, SCENE_W, 0.9, '#5e6a30') + rc(0, 28.2, SCENE_W, SCENE_H - 28.2, '#33488c') + rc(0, 28.2, SCENE_W, 0.5, '#50609e')
for (let i = 0; i < 16; i++) {
const x = SCENE_W - rnd(24, 520) // none in front of the sphinx
out += `<g transform="translate(${x.toFixed(1)} 23.6)">${PALM}</g>`
}
for (let i = 0; i < 70; i++) {
const x = rnd(0, SCENE_W), y = rnd(29, SCENE_H - 0.5), d = rnd(1.5, 4)
out += `<rect x="${x.toFixed(1)}" y="${snap(y)}" width="${rnd(1, 3).toFixed(1)}" height="${PX.toFixed(4)}" fill="#ffa070" opacity="0">${an('opacity', '0;0.8;0', d.toFixed(2), ` begin="-${rnd(0, d).toFixed(2)}s"`)}</rect>`
}
// a felucca drifting downstream
const bd = 150
out += `<g>${BOAT}${mv(`-8 25;${SCENE_W + 4} 25`, bd, ` begin="-${rnd(0, bd).toFixed(0)}s"`)}</g>`
// a camel caravan plodding across the sand, right to left
const cd = 160, cb = rnd(0, cd)
const camel = (dx: number) => {
const legs = CAMEL.map((rows, i) => `<g${i ? ' opacity="0"' : ''}>${art(rows, DPAL, 0.5)}${an('opacity', i ? '0;1' : '1;0', 0.9, ' calcMode="discrete"')}</g>`).join('')
return `<g transform="translate(${dx} 0)">${legs}</g>`
}
const walker = `<g transform="translate(-3 1)">${art(['.s.', 'www', 'www', 'w.w'], DPAL, 0.5)}${mv('0 0;0 -0.25', 0.45, ' calcMode="discrete"')}</g>`
out += `<g>${walker}${camel(0)}${camel(7)}${camel(14)}${mv(`${SCENE_W + 10} 22.8;-30 22.8`, cd, ` begin="-${cb.toFixed(0)}s"`)}</g>`
return out
}
const desertBack = live(desertBase), desertNear = live(desertFront)

// the great pyramid under construction: an earth ramp up its side and a crew at the top
// a worker standing upright: dark hair, bare shoulders, white from the waist down, legs that step as he goes
const PMAN_TOP = art(['.k.', '.s.', 'sss', '.s.', 'www'], DPAL, 0.45)
const PMAN_LEGS = [art(['w.w'], DPAL, 0.45, 5), art(['.w.'], DPAL, 0.45, 5)]
const man = (dx: number, dy = 0, quick = 0.4) => {
const b = ` begin="-${rnd(0, quick).toFixed(2)}s"`
return `<g transform="translate(${dx} ${(dy - 0.7).toFixed(2)})">${PMAN_TOP}` +
`<g>${PMAN_LEGS[0]}${an('opacity', '1;0', quick, ' calcMode="discrete"' + b)}</g><g opacity="0">${PMAN_LEGS[1]}${an('opacity', '0;1', quick, ' calcMode="discrete"' + b)}</g>` +
`${mv('0 0;0 -0.15', quick, ' calcMode="discrete"' + b)}</g>`
}
const block = (x: number, y: number) => rc(x, y, 2, 1.4, '#d9b47a') + rc(x, y, 2, 0.4, '#ecd09a') + rc(x + 1.5, y, 0.5, 1.4, '#b8935a')
const rampTop = (t: number) => { const tt = Math.min(t, BIG.h - 2); return [BIG.cx - BIG.half * (1 - tt / BIG.h), BIG.base - tt] as const }
const rampD = (t: number) => { const [x, y] = rampTop(t); return `M${RAMP0} ${BIG.base}L${x.toFixed(2)} ${y}H${BIG.cx}V${BIG.base}z` }
const rampEdge = (t: number) => { const [x, y] = rampTop(t); return `M${RAMP0} ${BIG.base}L${x.toFixed(2)} ${y}` }
const crewAt = (t: number) => { const [x, y] = rampTop(t); return `translate(${(x - 4).toFixed(2)} ${y - 2})` }
const RAMP_STYLE = 'fill="#7a4630"', EDGE_STYLE = 'fill="none" stroke="#a86a48" stroke-width="0.35" shape-rendering="geometricPrecision"'
// a worker strolling slowly between two spots, turning round at each end
function stroll(x0: number, x1: number, y: number, dur: number): string {
const b = ` begin="-${rnd(0, dur).toFixed(1)}s"`, flip = x1 > x0 ? '1 1;-1 1' : '-1 1;1 1'
return `<g transform="translate(0 ${y.toFixed(2)})"><g>${man(-0.75, 0, 0.6)}` +
mv(`${x0.toFixed(1)} 0;${x1.toFixed(1)} 0;${x0.toFixed(1)} 0`, dur, ` calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"${b}`) +
`<animateTransform attributeName="transform" type="scale" values="${flip}" keyTimes="0;0.5" dur="${dur}s" calcMode="discrete" additive="sum"${b} repeatCount="indefinite"/></g></g>`
}
// a worker wandering slowly up the ramp and back down
function climb(t: number, dur: number): string {
const [x, y] = rampTop(t), b = ` begin="-${rnd(0, dur).toFixed(1)}s"`
return `<g>${man(-0.75, 0, 0.6)}${mv(`${RAMP0 + 1} ${BIG.base - 2.3};${(x - 2).toFixed(1)} ${(y - 2.1).toFixed(1)};${RAMP0 + 1} ${BIG.base - 2.3}`, dur, ` calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"${b}`)}` +
`<animateTransform attributeName="transform" type="scale" values="-1 1;1 1" keyTimes="0;0.5" dur="${dur}s" calcMode="discrete" additive="sum"${b} repeatCount="indefinite"/></g>`
}
function bigIdle(): string {
const { cx, half, h, base, done } = BIG
return `<path d="${rampD(done)}" ${RAMP_STYLE}/><path d="${rampEdge(done)}" ${EDGE_STYLE}/>` + pyramid(cx, half, h, base, done) +
block(cx - 6, base - done - 1.4) + block(cx + 2, base - done - 1.4) +
stroll(cx - 12, cx - 3, base - done - 2, 14) + stroll(cx - 1, cx + 9, base - done - 2, 17) + stroll(cx + 8, cx - 6, base - done - 2, 21) +
climb(done, 24) +
`<g transform="translate(${RAMP0 - 6} ${base - 1})">${rc(0, 0.6, 2.4, 1.4, '#d9b47a')}${rc(-0.3, 2, 3, 0.4, '#7a4a26')}</g>` +
stroll(RAMP0 - 16, RAMP0 - 2, base - 0.6, 18) + stroll(RAMP0 - 3, RAMP0 - 20, base - 0.6, 23)
}
// while he works the crew lays one course after another until the gold capstone is set
const BUILD_STEP = 5
function bigWork(): string {
const { cx, half, h, base, done } = BIG
const n = h - done, at = (i: number) => (i * BUILD_STEP).toFixed(1)
let ramp = `<path d="${rampD(done)}" ${RAMP_STYLE}>`, edge = `<path d="${rampEdge(done)}" ${EDGE_STYLE}>`, crew = `<g transform="${crewAt(done)}">`
let out = pyramid(cx, half, h, base, done)
for (let i = 1; i <= n; i++) {
const k = done + i - 1, y = base - 1 - k
ramp += `<set attributeName="d" to="${rampD(k + 1)}" begin="${at(i)}s" fill="freeze"/>`
edge += `<set attributeName="d" to="${rampEdge(k + 1)}" begin="${at(i)}s" fill="freeze"/>`
crew += `<set attributeName="transform" to="${crewAt(k + 1)}" begin="${at(i)}s" fill="freeze"/>`
// the new course drops into place with a puff of dust
out += `<g opacity="0">${course(cx, half, h, base, k)}<set attributeName="opacity" to="1" begin="${at(i)}s" fill="freeze"/></g>` +
`<rect x="${(cx - half * (1 - k / h) - 1).toFixed(2)}" y="${y - 0.4}" width="${(2 * half * (1 - k / h) + 2).toFixed(2)}" height="1.4" fill="#f4d8b0" opacity="0">` +
`<animate attributeName="opacity" values="0.8;0" dur="1.2s" begin="${at(i)}s" fill="freeze"/></rect>`
// two carriers haul a block up the ramp to whatever height it has reached
const [tx, ty] = rampTop(k)
for (const off of [0, 1.4]) {
out += `<g opacity="${i === 1 ? 1 : 0}">${i > 1 ? `<set attributeName="opacity" to="1" begin="${at(i - 1)}s"/>` : ''}<set attributeName="opacity" to="0" begin="${at(i)}s" fill="freeze"/>` +
`<g>${block(-0.5, -1.4)}${man(0, 0, 0.35)}${mv(`${RAMP0 - 2} ${base - 2};${(tx - 3).toFixed(1)} ${(ty - 2).toFixed(1)}`, 2.8, ` begin="${(off - 3).toFixed(1)}s"`)}</g></g>`
}
}
ramp += '</path>'; edge += '</path>'
crew += `${man(0, 0)}${man(1.6, 0, 0.3)}${man(3.2, 0)}</g>`
// once the capstone is set it flashes, and keeps catching the light
const apex = base - h + 0.6, D = (n * BUILD_STEP).toFixed(1)
const flash = `<g opacity="0" shape-rendering="geometricPrecision" transform="translate(${cx} ${apex})"><set attributeName="opacity" to="1" begin="${D}s" fill="freeze"/>` +
`<circle r="3" fill="#fff6c0" opacity="0.5">${an('r', '1;3.5;1', 1.2)}</circle>${rc(-3, -PX / 2, 6, PX, '#ffffff')}${rc(-PX / 2, -3, PX, 6, '#ffffff')}</g>`
return ramp + edge + out + crew + flash
}

// little hieroglyphs that pour out from him as he speaks, sparkling in jewel colours
const HIEROGLYPHS = [
['.yyy.', '.y.y.', '.yyy.', 'yyyyy', '..y..', '..y..'],
['..yyy..', '.y.k.y.', 'yyyyyyy', '...y.y.', '...y..y'],
['.yy..', 'yyy..', '.yyyy', '..yy.', '..y.y'],
['y.y.y', '.yyy.', 'yyyyy', '.yyy.', 'y.y.y'],
['.y.y.y', 'y.y.y.'],
['.y', 'yy', 'yy', 'yy', '.y', '.y'],
['.yyy.', 'yyyyy', 'yyyyy', '.yyy.'],
].map(rows => art(rows, { y: 'currentColor', k: '#1c1626' }, 0.6))
function desertWork(): string {
const sx = SCENE_W - 172, sy = SCENE_H - 27 + 5
// the sun's rays, sweeping slowly and pulsing
let rays = ''
for (let i = 0; i < 16; i++) {
const a = (i * 360) / 16, L = i % 2 ? 7 : 11
rays += `<line x1="0" y1="-4" x2="0" y2="${-4 - L}" stroke="#ffc080" stroke-width="${i % 2 ? 0.4 : 0.6}" stroke-linecap="round" opacity="0.7" transform="rotate(${a})"/>`
}
let out = `<g shape-rendering="geometricPrecision" transform="translate(${sx} ${sy})"><g>${rays}${rot('0;360', 40)}</g>${an('opacity', '0.6;1;0.6', 1.6)}</g>`
// capstones flash
for (const [cx, , h, base] of PYRAMIDS.slice(0, 2)) {
const y = base - h + 0.5
out += `<g shape-rendering="geometricPrecision" transform="translate(${cx} ${y})"><circle r="2.5" fill="#fff6c0" opacity="0.5">${an('r', '1;3;1', rnd(0.8, 1.4).toFixed(2))}</circle>` +
rc(-2.5, -PX / 2, 5, PX, '#ffffff') + rc(-PX / 2, -2.5, PX, 5, '#ffffff') + `${an('opacity', '1;0.4;1', rnd(0.6, 1).toFixed(2))}</g>`
}
// a work gang hauling a stone block on a sledge toward the great pyramid
const gang = `<path d="M0 1 H-1.2 M-0.2 1.3 L-12 1.6" stroke="#7a5a32" stroke-width="0.25"/>` +
rc(0, -1.4, 4, 3, '#d9b47a') + rc(0, -1.4, 4, 0.5, '#ecd09a') + rc(3.3, -1.4, 0.7, 3, '#b8935a') + rc(-0.3, 1.6, 4.6, 0.5, '#7a4a26') +
man(-4) + man(-7) + man(-10) + man(-13)
const gd = 26
for (const k of [0, 1]) out += `<g>${gang}${mv(`${SCENE_W - 330} 24.4;${RAMP0 - 6} 24.4`, gd, ` begin="-${(k * gd / 2).toFixed(1)}s"`)}${an('opacity', '0;1;1;0', gd, ` keyTimes="0;0.05;0.92;1" begin="-${(k * gd / 2).toFixed(1)}s"`)}</g>`
return out
}
// as he speaks, hieroglyphs stream out from him, each one sparkling through jewel colours
const GLYPH_COLORS = ['#ffd640', '#2fd6c8', '#ff7ab8', '#ffffff', '#7fa8ff', '#9dff8a']
const crookSparks = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FLY_W} ${FLY_H}" shape-rendering="crispEdges">` + Array.from({ length: 6 }, (_, i) => {
const d = rnd(3.2, 4.4), b = ` begin="${(i * 0.75).toFixed(2)}s"`, y0 = rnd(3, 6), y1 = rnd(1, 6)
const c0 = pickOf(GLYPH_COLORS), cols = [c0, pickOf(GLYPH_COLORS), c0].join(';')
const glyph = i % 3 === 5
? '<path d="M0 -0.7L0.7 0L0 0.7L-0.7 0z" fill="currentColor" shape-rendering="geometricPrecision"/>'
: `<g transform="translate(-1.5 -1.8)">${pickOf(HIEROGLYPHS)}</g>`
return `<g opacity="0" color="${pickOf(GLYPH_COLORS)}">${glyph}` +
`<animate attributeName="color" values="${cols}" dur="${rnd(2.4, 3.6).toFixed(2)}s" calcMode="discrete" repeatCount="indefinite"/>` +
mv(`1 ${y0.toFixed(1)};${rnd(30, 60).toFixed(0)} ${y1.toFixed(1)}`, d.toFixed(2), ` calcMode="spline" keySplines="0.2 0.6 0.4 1"${b}`) +
an('opacity', '1;1;0', d.toFixed(2), ` keyTimes="0;0.7;1"${b}`) + '</g>'
}).join('') + '</svg>'
const pharaohScene = (working: boolean): Scene => ({
sky: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_W} ${SCENE_H}" preserveAspectRatio="xMaxYMax slice" shape-rendering="crispEdges">${desertBack()}${working ? bigWork() : bigIdle()}${desertNear()}${working ? desertWork() : ''}</svg>`,
fly: working ? crookSparks() : EMPTY_FLY,
})
type Pixel = { band: { idle: string; talking: string }; mini: string; name: string; doing: string; scene: (w: boolean) => Scene; idleColor?: string; tape?: string[]; idle?: Scene; work?: Scene }
const PIXEL: Record<string, Pixel> = {
merlin: { band: MERLIN_BAND_SVG, mini: MERLIN_SVG.talking, name: 'Merlin the pixel wizard', doing: 'his wand pouring out magic', scene, idleColor: '#3d4a7a', tape: ['#6a2bd6', '#d62b8a', '#1f5fd6', '#c96a00', '#6a2bd6'] },
bob: { band: BOB_BAND_SVG, mini: BOB_SVG.talking, name: 'Bob the pixel foreman', doing: 'pointing and barking orders at his crew', scene: bobScene, idleColor: '#eef0f6', tape: ['#ffd21a', '#fff', '#b8bcc6', '#ffd21a'] },
doug: { band: NOVA_BAND_SVG, mini: NOVA_SVG.talking, name: 'Captain Doug the pixel starship captain', doing: 'steering his ship as it jumps to warp', scene: novaScene, idleColor: '#c9d6ff', tape: NOVA_TAPE },
pharaoh: { band: PHARAOH_BAND_SVG, mini: PHARAOH_SVG.talking, name: 'the Pharaoh, a pixel king of the Nile', doing: 'speaking hieroglyphs into the air as his workers build the great pyramid', scene: pharaohScene, idleColor: '#ffe2cc', tape: PHARAOH_TAPE },
}
const pixelScene = (p: Pixel, working: boolean): Scene => {
if (working) return (p.work ??= p.scene(true))
return (p.idle ??= p.scene(false))
}

type Color = 'red' | 'green' | 'yellow' | 'blue' | 'magenta' | 'cyan' | 'white' | 'gray'
type Head = {
label: string
lines: string[]
colors: Color[]
eyes: string[]
blink: string
mouths: string[] // first is closed
say: string[]
idle: string[]
}

const HEADS: Record<string, Head> = {
merlin: {
label: 'Merlin',
lines: ['      /\\', '     /*.\\', '    / .* \\', '  ~/______\\~', '    {E}', '    \\_{M}_/', '     \\||||/', '      \\||/'],
colors: ['magenta', 'magenta', 'magenta', 'magenta', 'white', 'white', 'white', 'white'],
eyes: ['(o  o)', '(O  o)', '(o  O)', '(*  *)'],
blink: '(-  -)',
mouths: ['__', 'O_', '()', '<>', '~~', 'o_'],
say: MERLIN_SAY,
idle: MERLIN_IDLE,
},
goof: {
label: 'Goofball',
lines: ['    \\|//', '   {E}', '  (  <>  )', '   \\ {M}/', "    `---'"],
colors: ['magenta', 'yellow', 'red', 'yellow', 'yellow'],
eyes: ['(O  o)', '(o  O)', '(@  @)'],
blink: '(-  -)',
mouths: ['___', '(O)', '<o>', '~~~', '[D]', '(o)'],
say: ['blah blah blah…', 'reconciling… reconciling…', 'hold my calculator', '*beep boop* debits!', 'carry the one…', 'mm-hmm, mm-hmm', 'WHO touched the ledger?', 'crunching numbers, nom nom', 'thinking very hard', 'one sec, one sec…'],
idle: ['…', 'zzz', "I'm bored", 'ask me something!'],
},
robot: {
label: 'Robot',
lines: ['     _|_', '   [{E}]', '   | -=- |', '   |[{M}]|', "   '-----'"],
colors: ['red', 'cyan', 'cyan', 'green', 'cyan'],
eyes: ['o___o', 'O___o', 'o___O', '0___0'],
blink: '-___-',
mouths: ['___', '###', '=-=', '/\\/', '|||', '-=-'],
say: ['PROCESSING… PROCESSING…', 'BEEP. BOOP. BALANCED.', 'COMPUTING TAXES— ERROR: NOT MY JOB', 'DOES NOT COMPUTE (yet)', 'LOADING SPREADSHEET 9%', '01001000 01001001', 'I AM 87% CALCULATOR', 'RECONCILE. RECONCILE.'],
idle: ['…', 'STANDBY', 'beep?', 'POWER SAVING MODE'],
},
cat: {
label: 'Office cat',
lines: ['    /\\_/\\', '   {E}', '    > {M} <', '   (")_(")'],
colors: ['yellow', 'yellow', 'magenta', 'yellow'],
eyes: ['( o.o )', '( O.O )', '( o.O )', '( ^.^ )'],
blink: '( -.- )',
mouths: ['w', 'o', 'O', '~', 'v', 'O'],
say: ['meow meow meow…', 'knocking your receipts off the desk', 'I sat on the keyboard, sorry', 'purrrr-ocessing', 'feed me (data)', 'mrrp? mrrrp.', 'chasing the cursor…', 'this ledger is my bed now'],
idle: ['zzz', '*stretches*', '…', '*licks paw*'],
},
alien: {
label: 'Alien',
lines: ['   .-""""-.', '  / {E} \\', '  |   ..   |', '   \\  {M}  /', "    `----'"],
colors: ['green', 'green', 'green', 'green', 'green'],
eyes: ['(O)(O)', '(o)(O)', '(@)(@)', '(O)(o)'],
blink: '(-)(-)',
mouths: ['__', '()', '<>', '~~', 'OO', '[]'],
say: ['take me to your bookkeeper', 'earthlings use… "money"?', 'scanning human finances…', 'zorp zorp zorp', 'your W-2 is fascinating', 'phoning home re: cash flow', 'probing… the general ledger'],
idle: ['…', 'zorp?', '*hovers*', 'beam me up'],
},
accountant: {
label: 'Accountant',
lines: ['   _________', '  [=VISOR=]', '   {E}  ✎', '  (    >   )', '   \\  {M}  /', "    '----'"],
colors: ['green', 'green', 'white', 'yellow', 'yellow', 'yellow'],
eyes: ['(O)-(O)', '(o)-(O)', '($)-($)', '(O)-(o)'],
blink: '(-)-(-)',
mouths: ['__', 'O_', '()', '<>', '==', 'o_'],
say: ['debits on the left, credits on the right!', "where's the receipt?", 'that is NOT a business lunch', 'reconciling your bank account…', 'carry the one… carry the one…', 'payroll goes out Friday!', 'beautiful. a balanced ledger.', 'do what you do best…'],
idle: ['…', '*sharpens pencil*', 'zzz', '*taps calculator*'],
},
ghost: {
label: 'Ghost',
lines: ['   .-"""""-.', '  / {E} \\','  |    {M}    |', '  |         |', '  |/\\/\\/\\/\\/|'],
colors: ['white', 'white', 'white', 'white', 'white'],
eyes: ['(o) (o)', '(O) (O)', '(o) (O)', '(@) (@)'],
blink: '(-) (-)',
mouths: ['-', 'o', 'O', '0', '~', 'O'],
say: ['boooo-kkeeping…', 'I haunt unreconciled accounts', 'oooOOOooo', 'who left this invoice unpaid?', 'spooky… a missing receipt', 'rattling the filing cabinets'],
idle: ['*floats*', 'boo?', '…', '*goes see-through*'],
},
pirate: {
label: 'Pirate',
lines: ['    _______', '  _|___X___|_', '   {E}', '  (    <    )', '   \\  {M}  /', '    \\|||||/'],
colors: ['gray', 'gray', 'yellow', 'yellow', 'yellow', 'red'],
eyes: ['(  o   =)', '(  O   =)', '(  @   =)'],
blink: '(  -   =)',
mouths: ['___', '(O)', '<o>', 'www', '~~~', 'ARR'],
say: ['arrr, where be the receipts?', 'X marks the profit', 'shiver me spreadsheets!', 'walk the plank, late invoices!', 'pieces of eight… reconciled', 'yo ho ho and a balanced ledger'],
idle: ['arrr', '*polishes hook*', '…', '*squawk*'],
},
dog: {
label: 'Dog',
lines: [' __        __', '/  \\______/  \\', '\\_  {E}  _/', '  (   (_)   )', '   \\  {M}  /'],
colors: ['yellow', 'yellow', 'yellow', 'red', 'yellow'],
eyes: ['(o  o)', '(O  O)', '(o  O)', '(^  ^)'],
blink: '(-  -)',
mouths: ['_', 'U', 'O', 'w', 'u', 'U'],
say: ['WOOF! is that a treat?', 'I fetched your bank statements', 'good boy did the payroll!', 'SQUIRREL!! …sorry, where was I', 'bark bark (that means "balanced")', 'I chewed up the old invoices'],
idle: ['zzz', '*wags tail*', '*chases tail*', '…'],
},
frog: {
label: 'Frog',
lines: ['   {E}', '  (            )', '   \\  {M}  /', '    ^^      ^^'],
colors: ['green', 'green', 'green', 'green'],
eyes: ['(o)____(o)', '(O)____(O)', '(o)____(O)', '(@)____(@)'],
blink: '(-)____(-)',
mouths: ['______', '\\____/', '(____)', '  OO  ', ' ~~~~ ', '\\____/'],
say: ['ribbit ribbit', 'hopping between accounts', 'croak… I mean, cash flow', 'catching bugs in the books', 'leap year? leap LEDGER', 'one lily pad, two lily pads…'],
idle: ['*blinks slowly*', 'ribbit?', '…', '*catches a fly*'],
},
bob: {
label: 'Bob',
lines: ['      _[]_', '    _/____\\_', '   {E}', '  (   (_)   )', '   \\ {M} /', '   [|o|=|o|]'],
colors: ['yellow', 'yellow', 'white', 'white', 'white', 'red'],
eyes: ['( o     o )', '( O     O )', '( o     O )', '( ^     ^ )'],
blink: '( -     - )',
mouths: ['___', '(O)', '<o>', '[D]', '~~~', 'o_o'],
say: BOB_SAY,
idle: BOB_IDLE,
},
doug: {
label: 'Captain Doug',
lines: ['      ,~~~,', '    _/~~~~~\\_', '   {E}', '  (   (_)   )', ' o-\\  {M}  /', '   [ *  |   ]'],
colors: ['yellow', 'yellow', 'white', 'white', 'white', 'red'],
eyes: ['( o     o )', '( -     o )', '( ^     o )', '( o     O )'],
blink: '( -     - )',
mouths: ['__/', '(O)', '<o>', '_-~', 'o_/', 'HA!'],
say: NOVA_SAY,
idle: NOVA_IDLE,
},
pharaoh: {
label: 'the Pharaoh',
lines: ['      _/^\\_', '    _/=====\\_', '   |={E}=|', '   |=(   ^   )=|', '   |=(  {M}  )=|', '        |#|', '   [=#=#=#=#=]'],
colors: ['yellow', 'blue', 'blue', 'yellow', 'yellow', 'yellow', 'cyan'],
eyes: ['( o   o )', '( O   o )', '( o   O )', '( ^   ^ )'],
blink: '( -   - )',
mouths: ['___', '(O)', '<o>', '---', '(o)', 'o_o'],
say: PHARAOH_SAY,
idle: PHARAOH_IDLE,
},
santa: {
label: 'Santa',
lines: ['      ___ *', '    _/___\\_', '   {E}', '  (   (_)   )', '  (\\  {M}  /)', '   \\\\\\\\|////'],
colors: ['red', 'red', 'white', 'red', 'white', 'white'],
eyes: ['( o     o )', '( O     O )', '( ^     ^ )', '( o     O )'],
blink: '( -     - )',
mouths: ['___', 'HO!', '(O)', '<o>', 'HO!', '~~~'],
say: ['HO HO HO!', 'checking the books twice…', "naughty or nice? (it's the receivables)", 'the elves need payroll by the 24th!', 'milk, cookies, reconciled accounts', 'year-end close… at the North Pole'],
idle: ['*eats cookie*', 'ho ho ho…', '…', '*jingle*'],
},
}
const NAMES = Object.keys(HEADS)

export const register: Register = on => {
let tick: { cancel(): void } | undefined

on('session.start', async ($, e, next) => {
await $.command.register({
name: 'head',
description: 'Talking head: /head to hide or show, /head <name> to switch',
argumentHint: NAMES.join(' | '),
})
tick?.cancel()
let idleSkip = 0
tick = $.clock.every(180, async () => {
if (await read($, isHidden)) return
if (!(await read($, isTalking)) && ++idleSkip % 4 !== 0) return
await update($, frame, n => n + 1)
})
return next(e)
})

on('prompt.compose', async ($, e, next) => {
const r = await next(e)
const text = [
'# Merlin, the talking head',
'This session has a small mod installed called "talking-head". It draws Merlin, an 8-bit pixel wizard with a purple pointy hat, a gold tassel and a white beard, in the band just above the prompt box (desktop and phone apps; an ASCII version in a terminal). Behind him is a bright daytime sky with a thin strip of outer space along the very top (twinkling stars, bigger + stars that pop in, a slowly turning galaxy and now and then a shooting star), fading into blue; a pale crescent moon (the sun is below the horizon) over a hazy blue mountain with green pines in the bottom-right corner, a small, distant range of pale blue peaks to its left (its skyline is fixed by a seed: never change or reset it unless the person asks), a few of them snow-capped, with low clouds drifting in front of it (but behind the main mountain), a pale horizon along the bottom, and white clouds drifting left to right.',
'While you (Claude) are working he holds a wand, his tassel whirls, magic swirls and sparkles fill the sky, and his wizard puns show in an 8-bit pixel font whose letters blink in colors and wiggle. When idle he shows a dim italic line such as "*strokes beard*" or "*polishes crystal ball*". Only the magic comes and goes; the sky carries on without resetting.',
'He is decoration only: he cannot read or say anything on his own and does not change your answers. When the person refers to Merlin, the wizard, or "the head", this is what they mean; you can play along with him in a light way.',
'Commands the person can type: /head hides or shows him; /head <name> switches character (merlin, bob, doug, pharaoh, goof, robot, cat, alien, accountant, ghost, pirate, dog, frog, santa); /head merlin brings Merlin back.',
'Bob (/head bob) is a hard-hat foreman over a busy street and a sandy lot; while you work he barks orders and his crew builds.',
'Captain Doug (/head doug) is a swaggering, smirking starship captain in an orange tunic who talks in dramatic pauses; his scene is a chase cam just behind his ship, flying toward a far ringed planet with stars drifting past; while you work it jumps to warp, stars streaking out from the vanishing point, escort fighters weaving and firing, and he swings a steering wheel back and forth and calls orders without the smirk.',
'The Pharaoh (/head pharaoh; /head pharoah also works) is a pixel king of the Nile in a blue-and-gold striped headdress with a golden cobra, kohl-lined eyes and a small black goatee just under his chin, bare shoulders under a broad gold collar, holding a blue-and-gold crook; his scene is a desert under a deep red haze with a glowing sun, small finished pyramids, a sandstone sphinx at the far right, turned three-quarters toward the viewer with a big round striped headdress framing its face, an obelisk and a great pyramid still being built (an earth ramp up its side, its workers strolling slowly about on top, on the ramp and at its foot), a camel caravan, palms along a blue Nile and a felucca sailing by; while you work he raises and rocks his crook, a few hieroglyphs drift out from him into the air, slowly changing colour, the sun throws sweeping rays, work gangs haul stone blocks to the ramp, carriers climb it, and the great pyramid rises course by course, the ramp and crew climbing with it, until its gold capstone is set and flashes, and he talks in Egyptian puns (never ones that name gods).',
'This exact version is the person\'s chosen default ("super save"). Do not change him unless the person asks. The mod lives in the person\'s public GitHub repo michaelcbenayei/talking-head: talking-head/ is the source and talking-head.txz the packed copy. The setup script of the person\'s Default cloud environment downloads talking-head.txz from raw.githubusercontent.com in every new cloud session, unpacks it into ~/.claude/skills/talking-head and keeps a copy at ~/.claude/merlin-default.txz. If he is missing or broken, restore that copy with: tar xJf ~/.claude/merlin-default.txz -C ~/.claude/skills. To change him for future sessions, edit the mod, rebuild talking-head.txz, and push both to the repo\'s main branch (attach it with add_repo first); the setup script does not need to change. He does not appear in sessions run on the person\'s own computer.',
].join('\n\n')
return { sections: [...r.sections.filter(x => x.id !== 'talking-head:merlin'), { id: 'talking-head:merlin', text, scope: 'session' }] }
})

on('prompt.submit', async ($, e, next) => {
const ps = PIXEL[await read($, style).catch(() => '')]
if (ps) ps.work = ps.scene(true) // the same sky, picked up where it is now, with fresh magic on top
await update($, isTalking, () => true).catch(() => {})
return next(e)
})

on('turn.complete', async ($, e, next) => {
const pi = PIXEL[await read($, style).catch(() => '')]
if (pi) pi.idle = pi.scene(false) // the same sky, picked up where it is now
await update($, isTalking, () => false)
return next(e)
})

on('command.run', { command: 'head' }, async ($, e) => {
const asked = e.args.trim().toLowerCase()
const want = ({ pharoah: 'pharaoh', pharoh: 'pharaoh', pharao: 'pharaoh' } as Record<string, string>)[asked] ?? asked
if (!want) {
const hidden = await update($, isHidden, h => !h).catch(() => false)
return { text: hidden ? 'Talking head hidden. Type /head to bring him back.' : "He's back." }
}
if (!HEADS[want]) {
return { text: `No head called "${want}". Try: ${NAMES.join(', ')}` }
}
await update($, style, () => want).catch(() => '')
await update($, isHidden, () => false).catch(() => false)
return { text: `Switched to ${HEADS[want].label}.` }
})

on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
if (e.props.hasSurvey || e.props.maxRows < 4 || (await read($, isHidden))) return next(e)
const ui = $.ui.resolve(e)
const { Box, Text } = ui
const Svg = 'Svg' in ui ? ui.Svg : undefined
const head: Head = HEADS[await read($, style)] ?? HEADS.goof!
const talking = e.props.isWorking || (await read($, isTalking))
const f = await read($, frame)

const blink = f % 23 === 0 || f % 23 === 1
const eyes = (blink ? head.blink : head.eyes[Math.floor(f / 9) % head.eyes.length]) ?? head.blink
const mouth = (talking ? head.mouths[1 + (f % (head.mouths.length - 1))] : head.mouths[0]) ?? ''
const say = (talking ? head.say[Math.floor(f / 14) % head.say.length] : head.idle[Math.floor(f / 40) % head.idle.length]) ?? '…'
const pix = PIXEL[await read($, style)]
if (pix && Svg && e.surface !== 'terminal') {
const line = say
const sc = pixelScene(pix, talking)
return (
<Box flexDirection="column" backgroundColor={SKY} width="100%" overflow="hidden">
{/* An invisible post that gives the band its height: top gap, Merlin, and the sunset below him. */}
<Svg source={EMPTY_FLY} alt="" width={3} height={(3 + 17 + HAZE_H) * 3} />
{/* The whole sky, one picture. */}
<Box position="absolute" top={0} bottom={0} left={0} right={0} overflow="hidden" flexDirection="row-reverse" alignItems="flex-end">
<Svg source={sc.sky} alt="" width={SCENE_W * 3} height={SCENE_H * 3} />
</Box>
{/* Merlin and his words, in a layer painted after the sky, so on top of it. */}
<Box position="absolute" top={0} left={0} right={0} flexDirection="column">
<Svg source={EMPTY_FLY} alt="" width={3} height={9} />
<Box flexDirection="row" alignItems="flex-end" gap={0} paddingLeft="sm">
<Svg
source={talking ? pix.band.talking : pix.band.idle}
alt={talking ? `${pix.name}, talking, ${pix.doing}` : `${pix.name}, waiting`}
width={WAND_VB_W * 3}
height={51}
/>
<Box flexDirection="column" alignItems="flex-start">
<Svg source={sc.fly} alt={talking ? pix.doing : ''} width={e.surface === 'mobile' ? 225 : FLY_W * 3} height={e.surface === 'mobile' ? 15 : FLY_H * 3} />
{talking ? (
<Box paddingBottom="xs">
<Svg source={pixelText(line, '#fff4e6', false, pix.tape).svg} alt={line} width={pixelText(line, '#fff4e6', false, pix.tape).w * PIXEL_SCALE} height={(PIXEL_ROWS + 2 * PIXEL_PAD) * PIXEL_SCALE} />
</Box>
) : (
<Text color={pix.idleColor ?? '#a9a4c0'} italic>{line}</Text>
)}
</Box>
</Box>
</Box>
</Box>
)
}
const bob = talking && f % 2 === 0 ? ' ' : ''
const width = Math.max(...head.lines.map(l => l.replace('{E}', eyes).replace('{M}', mouth).length)) + 2
const face = head.lines.map(l => (bob + l.replace('{E}', eyes).replace('{M}', mouth)).padEnd(width + 1))

return (
<Box flexDirection="row" alignItems="center">
<Box flexDirection="column">
{face.map((l, i) => (
<Text key={'l' + i} mono color={head.colors[i] ?? 'yellow'}>
{l}
</Text>
))}
</Box>
<Box flexDirection="column">
<Text mono dimColor={!talking}>
{talking ? '< ' + say + ' >' : '  ' + say}
</Text>
</Box>
</Box>
)
})

on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
const row = await next(e)
const pm = PIXEL[await read($, style)]
if (e.surface === 'terminal' || (await read($, isHidden)) || !pm) return row
const ui = $.ui.resolve(e)
const { Box } = ui
const Svg = 'Svg' in ui ? ui.Svg : undefined
if (!Svg) return row
return (
<Box flexDirection="row" alignItems="center" gap={1}>
<Svg source={pm.mini} alt={`${pm.name}, bouncing while Claude works`} width={18} height={19} />
{row}
</Box>
)
})
}
