import { expect, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'green-snowfall',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'snowfall', plugin: 'green-snowfall', glass: { blur: 16, opacity: 0.6 } },
} as const

test('session start sets one light green look with the snow scene', async ($, on) => {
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

test('the backdrop draws falling snow with no snow piled before any context is used', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })
    const svg = await ui.find({ type: 'Svg' })

    expect(JSON.stringify(svg)).toContain('@keyframes fall')
    expect(JSON.stringify(svg)).toContain('translate(0 210.0)')
    await ui.unmount()
  }
})

test('the snow lies deeper as the context fills', async ($, on) => {
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000, tokens: 100000, percent: 50 }, rateLimits: [], cost: { usd: 0 } } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'backdrop' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.invalidate', () => ({ value: undefined }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
  const svg = await ui.find({ type: 'Svg' })

  // Halfway between 210 (no snow) and -260 (full).
  expect(JSON.stringify(svg)).toContain('translate(0 -25.0)')
  await ui.unmount()
})
