// The scene is 1600 by 1000. The root is pinned to its bottom edge (YMax), so
// the snowbank stays in view in any window; a wide window crops the sky.
//
// Only three things move: the sheets of flakes. The snowbank's depth is
// drawn, not animated. Each moving
// part costs a full-window layer on the GPU, and a desktop holds a heavy scene
// still, so add flakes to a sheet rather than adding a sheet.
const WIDTH = 1600
const HEIGHT = 1000

// A fixed seed, so each redraw gives the same drawing and the animation goes on.
const makeRandom = (seed: number) => () => {
  seed = (seed * 48271) % 2147483647

  return seed / 2147483647
}

type Flakes = { count: number; size: number }

const drawFlakes = (flakes: Flakes, random: () => number) => {
  let drawn = ''

  for (let i = 0; i < flakes.count; i++) {
    // One flake per column, jittered, so none clump together.
    const x = (((i + random()) / flakes.count) * (WIDTH + 80) - 40).toFixed(1)
    const y = (random() * HEIGHT).toFixed(1)
    const size = flakes.size * (0.75 + random() * 0.5)

    const turn = Math.round(random() * 60)

    drawn += `<use href="#flake" transform="translate(${x} ${y}) rotate(${turn}) scale(${(size / 10).toFixed(2)})"/>`
  }

  return drawn
}

// A sheet is one tile of flakes drawn twice, a screen apart. It falls exactly
// one screen per loop and ends its drift where it began, so there is no seam.
const drawSheet = (name: string, kinds: Flakes[], seed: number) => {
  const random = makeRandom(seed)
  const flakes = kinds.map(kind => drawFlakes(kind, random)).join('')

  return `<g class="sheet ${name}"><g id="${name}">${flakes}</g><use href="#${name}" y="-${HEIGHT}"/></g>`
}

const STEPS = 16
const FALL = Array.from({ length: STEPS + 1 }, (_, i) => {
  const drift = Math.sin((i / STEPS) * Math.PI * 2) * 22

  return `${(i / STEPS) * 100}% { transform: translate(${drift.toFixed(1)}px, ${(i / STEPS) * HEIGHT}px); }`
}).join(' ')

// `used` is how full the context window is, 0 to 1: the snow lies that deep.
const EMPTY_OFFSET = 210
const FULL_OFFSET = -260

export const drawScene = (used: number) => {
  const clamped = Math.min(1, Math.max(0, used))
  const offset = (EMPTY_OFFSET + (FULL_OFFSET - EMPTY_OFFSET) * clamped).toFixed(1)

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMax slice">
<style>
.sheet { animation: fall 24s linear infinite; }
.far { animation-duration: 30s; }
.mid { animation-duration: 22s; }
.near { animation-duration: 16s; }
@keyframes fall { ${FALL} }
</style>
<defs>
<path id="arm" d="M0 0V-10M0 -4L-2.6 -6.4M0 -4L2.6 -6.4M0 -7L-1.8 -8.8M0 -7L1.8 -8.8"/>
<g id="flake" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
<use href="#arm"/><use href="#arm" transform="rotate(60)"/><use href="#arm" transform="rotate(120)"/>
<use href="#arm" transform="rotate(180)"/><use href="#arm" transform="rotate(240)"/><use href="#arm" transform="rotate(300)"/>
</g>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b4f4f"/><stop offset="1" stop-color="#137a76"/></linearGradient>
<linearGradient id="backSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bdbdbd"/><stop offset="1" stop-color="#8f8f8f"/></linearGradient>
<linearGradient id="frontSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f2f2"/><stop offset="1" stop-color="#cfcfcf"/></linearGradient>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sky)"/>
<g>
${drawSheet('far', [{ count: 110, size: 6 }], 1234)}
${drawSheet('mid', [{ count: 78, size: 9 }], 9153)}
${drawSheet('near', [{ count: 58, size: 14 }], 98765)}
</g>
<rect y="984" width="${WIDTH}" height="16" fill="#d9d9d9"/>
<g transform="translate(0 ${offset})">
<path fill="url(#backSnow)" d="M-20 1300V800C110 770 230 800 370 835S620 870 800 850S1080 790 1240 815S1490 765 1620 790V1300Z"/>
<path fill="url(#frontSnow)" d="M-20 1300V850C90 835 200 870 340 895S640 900 790 910S1060 875 1210 885S1480 820 1620 845V1300Z"/>
</g>
</svg>`
}
