import { expect, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'green-snowfall',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'snowfall', plugin: 'green-snowfall', glass: { blur: 16, opacity: 0.6 } },
} as const

test('session start sets one light look with the snow scene', async ($, on) => {
  let sent: unknown
  on('theme.set', (_, e) => {
    sent = e
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(JSON.stringify(sent)).toContain('"scene":"snowfall"')
  expect(JSON.stringify(sent)).toContain('"overrideColorScheme":"light"')
})

test('the backdrop draws falling snow and a bank that collects', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })
    const svg = await ui.find({ type: 'Svg' })

    expect(JSON.stringify(svg)).toContain('@keyframes fall')
    expect(JSON.stringify(svg)).toContain('@keyframes collect')
    await ui.unmount()
  }
})
