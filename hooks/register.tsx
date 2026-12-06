import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { drawScene } from './scene'

const SCENE_NAME = 'snowfall'

// Black only: the app shows this half even where its own mode is light.
const { theme, problems } = makeColors({
  label: 'Black snowfall',
  only: 'dark',
  roles: { accent: '#6ea8fe', danger: '#e5534b', success: '#57ab5a', warning: '#c69026', pro: '#a371f7' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b0b0b',
        'surface-1': '#141414',
        'surface-2': '#1b1b1b',
        'surface-3': '#222222',
        'text-primary': '#f2f2f2',
        'text-secondary': '#c8c8c8',
        'text-muted': '#a3a3a3',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  // No blur, and only a light black veil, so the flakes stay sharp and
  // show through the panels.
  backdrop: { scene: SCENE_NAME, glass: { blur: 0, tint: '#000000', opacity: 0.3 } },
}

// How full the context window is, 0 to 1. Read after each turn.
let used = 0

const measure = async ($: EngineInterface) => {
  try {
    const { context } = await $.session.usage()
    const next = (context.percent ?? 0) / 100

    if (Math.abs(next - used) >= 0.01) {
      used = next
      $.ui.invalidate('ui.render')
    }
  } catch {
    // No reading yet: keep the last depth.
  }
}

export const register: Register = on => {
  // Read the context's fill after each turn, and after a compaction.
  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    await measure($)

    return result
  })
  on('session.compact', async ($, e, next) => {
    const result = await next(e)
    await measure($)

    return result
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    await measure($)

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    // Leave another mod's backdrop alone.
    if (e.props.scene !== SCENE_NAME || e.props.plugin !== 'green-snowfall') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={drawScene(used)} alt="Snow falling on black, piling up as the context fills" isInteractive />
  })
}
