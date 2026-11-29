// The scene is 1600 by 1000. The root is pinned to its bottom edge (YMax), so
// the snowbank stays in view in any window; a wide window crops the sky.
//
// Only four things move: three sheets of flakes and the snowbank. Each moving
// part costs a full-window layer on the GPU, and a desktop holds a heavy scene
// still, so add flakes to a sheet rather than adding a sheet.
const WIDTH = 1600
const HEIGHT = 1000

// A fixed seed, so each redraw gives the same drawing and the animation goes on.
const makeRandom = (seed: number) => () => {
  seed = (seed * 48271) % 2147483647

  return seed / 2147483647
}

type Flakes = { count: number; size: number; isCrystal?: boolean }

const drawFlakes = (flakes: Flakes, random: () => number) => {
  let drawn = ''

  for (let i = 0; i < flakes.count; i++) {
    // One flake per column, jittered, so none clump together.
    const x = (((i + random()) / flakes.count) * (WIDTH + 80) - 40).toFixed(1)
    const y = (random() * HEIGHT).toFixed(1)
    const size = flakes.size * (0.75 + random() * 0.5)

    drawn += flakes.isCrystal
      ? `<use href="#crystal" transform="translate(${x} ${y}) rotate(${Math.round(random() * 60)}) scale(${(size / 10).toFixed(2)})"/>`
      : `<circle cx="${x}" cy="${y}" r="${size.toFixed(1)}"/>`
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

// The markup is the finished picture: deep snow, flakes in the air. That is
// what shows with reduced motion. Only the keyframes start the bank low.
export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMax slice">
<style>
.sheet { animation: fall 24s linear infinite; }
.far { animation-duration: 30s; }
.mid { animation-duration: 22s; }
.near { animation-duration: 16s; }
.bank { animation: collect 75s ease-out both; }
@keyframes fall { ${FALL} }
@keyframes collect { from { transform: translateY(180px); } to { transform: translateY(0); } }
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ed69f"/><stop offset="1" stop-color="#bbe4b7"/></linearGradient>
<linearGradient id="backSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef9ee"/><stop offset="1" stop-color="#d9efd9"/></linearGradient>
<linearGradient id="frontSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e8f6e8"/></linearGradient>
<g id="crystal" fill="none" stroke="#ffffff" stroke-opacity="1" stroke-width="2.2" stroke-linecap="round">
<path id="arm" d="M0 -10V10M-3 -8.5L0 -5.5L3 -8.5M-3 8.5L0 5.5L3 8.5"/><use href="#arm" transform="rotate(60)"/><use href="#arm" transform="rotate(120)"/>
</g>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sky)"/>
<g fill="#ffffff" stroke="#5fa568" stroke-opacity="0.45" stroke-width="1">
${drawSheet('far', [{ count: 110, size: 3.4 }], 1234)}
${drawSheet('mid', [{ count: 78, size: 5 }], 9153)}
${drawSheet('near', [{ count: 40, size: 7.5 }, { count: 18, size: 16, isCrystal: true }], 98765)}
</g>
<rect y="984" width="${WIDTH}" height="16" fill="#f4fbf4"/>
<g class="bank">
<path fill="url(#backSnow)" d="M-20 1010V800C110 770 230 800 370 835S620 870 800 850S1080 790 1240 815S1490 765 1620 790V1010Z"/>
<path fill="url(#frontSnow)" d="M-20 1010V850C90 835 200 870 340 895S640 900 790 910S1060 875 1210 885S1480 820 1620 845V1010Z"/>
</g>
</svg>`
