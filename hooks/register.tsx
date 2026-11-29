import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const SCENE_NAME = 'snowfall'

// Light green only: the app shows this half even where its own mode is dark.
const { theme, problems } = makeColors({
  label: 'Green snowfall',
  only: 'light',
  roles: { accent: '#1f7a5c', danger: '#b3392f', success: '#3f7d2f', warning: '#96650f', pro: '#6d4f94' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#d3eecf',
        'surface-1': '#e0f4dd',
        'surface-2': '#ecf9ea',
        'text-primary': '#12291a',
        'text-secondary': '#2c4835',
        'text-muted': '#36503e',
      },
    },
    git: {
      added: '#1f6a35',
      removed: '#a3271f',
      modified: '#7a5200',
      merged: '#6a3fa0',
      closed: '#a3271f',
      conflicting: '#8f4300',
      draft: '#4a5f50',
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'light',
  // The default glass blurs small flakes away, so keep it thin.
  backdrop: { scene: SCENE_NAME, glass: { blur: 2, opacity: 0.45 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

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

    return <Svg source={SCENE} alt="Snow falling on light green and collecting at the bottom" isInteractive />
  })
}
