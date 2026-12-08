import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { drawScene } from './scene'

const SCENE_NAME = 'snowfall'

// Light only: the app shows this half even where its own mode is dark.
const { theme, problems } = makeColors({
  label: 'Light green snowfall',
  only: 'light',
  roles: { accent: '#1f6feb', danger: '#cf222e', success: '#1a7f37', warning: '#9a6700', pro: '#8250df' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#dcf1df',
        'surface-1': '#e6f5e8',
        'surface-2': '#f1faf2',
        'text-primary': '#10261a',
        'text-secondary': '#2f4a39',
        'text-muted': '#4d6656',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'light',
  // No blur, and only a light green veil, so the flakes stay sharp and
  // show through the panels.
  backdrop: { scene: SCENE_NAME, glass: { blur: 0, tint: '#eaf7ec', opacity: 0.3 } },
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

    return <Svg source={drawScene(used)} alt="Snow falling on light green, piling up as the context fills" isInteractive />
  })
}
