import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Blush paper by day, sakura under the moon by night.
const { theme, problems } = makeColors({
  label: 'Cherry blossom',
  roles: { accent: '#d4577f', danger: '#c2412f', success: '#5f8f4e', warning: '#b67a1e', pro: '#7a5ea8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f5ebe8',
        'surface-1': '#f9f1ee',
        'surface-2': '#fdf8f6',
        'text-primary': '#38282d',
        'text-secondary': '#5c484e',
        'text-muted': '#735f66',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1c1519',
        'surface-1': '#241b20',
        'surface-2': '#2b2127',
        'surface-3': '#30252b',
        'text-primary': '#f6e9ec',
        'text-secondary': '#d6c3c9',
        'text-muted': '#b29ea5',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'sakura', glass: { blur: 20 } },
}

// Deterministic random, so the tree grows the same every time.
function rand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

const f = (n: number) => n.toFixed(1)

// The branches, as [start, control, end] curves from the trunk at the right.
const BRANCHES: Array<[number, number, number, number, number, number, number]> = [
  // x0, y0, cx, cy, x1, y1, width at the base
  [1380, 560, 1180, 300, 820, 180, 30],
  [1380, 520, 1420, 300, 1560, 120, 24],
  [1100, 330, 900, 360, 560, 300, 14],
  [900, 220, 700, 120, 380, 110, 12],
  [1250, 400, 1300, 250, 1240, 80, 14],
  [700, 160, 560, 200, 300, 250, 8],
  [1480, 250, 1560, 260, 1650, 330, 12],
  [1000, 270, 1000, 180, 960, 60, 8],
]

function point(b: (typeof BRANCHES)[number], t: number): [number, number] {
  const [x0, y0, cx, cy, x1, y1] = b
  const u = 1 - t
  return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]
}

const branchPaths = BRANCHES.map(b => {
  const [x0, y0, cx, cy, x1, y1, w] = b
  return `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" stroke-width="${w}"/>`
}).join('')

const PINKS = ['#f7c6d4', '#f2a9bf', '#fbd9e3', '#ec94b0', '#fde8ee']

// One five-petal flower: petals as small discs around a center.
function flower(x: number, y: number, r: number, turn: number): string {
  let d = ''
  for (let k = 0; k < 5; k++) {
    const a = ((turn + k * 72) * Math.PI) / 180
    const cx = x + Math.cos(a) * r * 1.05
    const cy = y + Math.sin(a) * r * 1.05
    d += `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`
  }
  return `<path d="${d}" fill="#fdeef2"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.45)}" fill="#d9567f"/>`
}

// Blossom clusters along each branch, from about a third of the way out.
let blossoms = ''
let flowers = ''
let seed = 1
for (const b of BRANCHES) {
  for (let t = 0.3; t <= 1.02; t += 0.09) {
    const [px, py] = point(b, Math.min(t, 1))
    const n = 4 + Math.floor(rand(seed++) * 5)
    for (let k = 0; k < n; k++) {
      const x = px + (rand(seed++) - 0.5) * 120
      const y = py + (rand(seed++) - 0.55) * 90
      const r = 8 + rand(seed++) * 13
      const color = PINKS[Math.floor(rand(seed++) * PINKS.length)] ?? '#f7c6d4'
      blossoms += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${color}" opacity="${f(0.45 + rand(seed++) * 0.4)}"/>`
    }
    // A couple of open flowers on top of each cluster.
    for (let k = 0; k < 2; k++) {
      flowers += flower(px + (rand(seed++) - 0.5) * 90, py + (rand(seed++) - 0.55) * 70, 5 + rand(seed++) * 4, rand(seed++) * 72)
    }
  }
}

const PETAL = 'M0 0C3 -7 11 -8 15 -2L13 0L15 2C11 8 3 7 0 0Z'

// Falling petals: a fixed column, a fall with a gentle drift, and a slow tumble.
const petals = Array.from({ length: 34 }, (_, i) => {
  const x = 150 + rand(500 + i) * 1450
  const rest = 120 + rand(540 + i) * 820
  const fall = 16 + rand(580 + i) * 14
  const sway = 3 + rand(620 + i) * 3
  const kind = ['', ' b', ' c'][i % 3]
  const color = PINKS[i % PINKS.length] ?? '#f7c6d4'
  const s = 0.8 + rand(660 + i) * 0.7
  return `<g transform="translate(${f(x)} 0)"><g class="fall${kind}" transform="translate(0 ${f(rest)})" style="animation-duration:${f(fall)}s;animation-delay:-${f(fall * rand(700 + i))}s"><g class="tumble" style="animation-duration:${f(sway)}s;animation-delay:-${f(sway * rand(740 + i))}s"><path d="${PETAL}" fill="${color}" transform="scale(${f(s)})"/></g></g></g>`
}).join('')

// Petals already settled on the grass.
const fallen = Array.from({ length: 40 }, (_, i) => {
  const x = 500 + rand(800 + i) * 1150
  const y = 900 + rand(850 + i) * 90
  const a = rand(900 + i) * 360
  return `<path d="${PETAL}" fill="${PINKS[i % PINKS.length]}" opacity="0.8" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"/>`
}).join('')

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" class="s0"/>
<stop offset="0.6" class="s1"/>
<stop offset="1" class="s2"/>
</linearGradient>
<radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" class="h0"/>
<stop offset="1" class="h1"/>
</radialGradient>
</defs>
<style>
.s0 { stop-color: #cfe1ee; }
.s1 { stop-color: #f3e4ea; }
.s2 { stop-color: #fbeee8; }
.h0 { stop-color: #fff6e0; stop-opacity: 0.7; }
.h1 { stop-color: #fff6e0; stop-opacity: 0; }
.orb { fill: #fff3d6; opacity: 0.85; }
.far { fill: #dccfdc; }
.near { fill: #a9c49a; }
.wood { stroke: #5b3a3a; fill: none; stroke-linecap: round; }
.trunk { fill: #5b3a3a; }
.bloom { opacity: 1; }
@media (prefers-color-scheme: dark) {
.s0 { stop-color: #120f1f; }
.s1 { stop-color: #2a1d33; }
.s2 { stop-color: #3d2638; }
.h0 { stop-color: #f2e6ff; stop-opacity: 0.35; }
.h1 { stop-color: #f2e6ff; stop-opacity: 0; }
.orb { fill: #efe6f2; opacity: 0.9; }
.far { fill: #33263d; }
.near { fill: #232c25; }
.wood { stroke: #4a3038; }
.trunk { fill: #4a3038; }
.bloom { opacity: 0.85; }
}
.canopy { transform-origin: 1380px 900px; animation: breeze 11s ease-in-out infinite alternate; }
@keyframes breeze { from { transform: rotate(-0.6deg); } to { transform: rotate(0.6deg); } }
.fall { animation: fall linear infinite; }
.fall.b { animation-name: fallb; }
.fall.c { animation-name: fallc; }
@keyframes fall { 0% { transform: translate(0px, -60px); } 50% { transform: translate(-70px, 470px); } 100% { transform: translate(-30px, 1060px); } }
@keyframes fallb { 0% { transform: translate(0px, -60px); } 50% { transform: translate(-120px, 480px); } 100% { transform: translate(-200px, 1060px); } }
@keyframes fallc { 0% { transform: translate(0px, -60px); } 50% { transform: translate(40px, 460px); } 100% { transform: translate(-60px, 1060px); } }
.tumble { animation: tumble ease-in-out infinite alternate; }
@keyframes tumble { from { transform: rotate(-50deg) scaleX(1); } to { transform: rotate(60deg) scaleX(0.5); } }
</style>
<rect width="1600" height="1000" fill="url(#sky)"/>
<circle cx="260" cy="200" r="160" fill="url(#halo)"/>
<circle class="orb" cx="260" cy="200" r="46"/>
<path class="far" d="M0 760Q260 680 520 730T1040 700T1600 720V1000H0Z"/>
<path class="near" d="M0 880Q400 820 800 860T1600 840V1000H0Z"/>
<path class="trunk" d="M1330 1000C1350 860 1340 700 1365 560C1372 520 1395 520 1400 560C1420 700 1440 860 1470 1000Z"/>
<g class="canopy">
<g class="wood">${branchPaths}</g>
<g class="bloom">${blossoms}${flowers}</g>
</g>
${fallen}
${petals}
</svg>`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(unpainted)

    const set = await $.theme.set(LOOK)
    if (!set.isDrawn) $.ui.status(set.reason)

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    // Draw only this mod's own scene; an installed copy may carry a longer plugin name.
    if (e.props.scene !== 'sakura') return next(e)

    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="A cherry blossom tree with petals drifting down" isInteractive />
  })
}
