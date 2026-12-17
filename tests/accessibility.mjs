import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined })
try {
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  const cdp = await p.context().newCDPSession(p)
  const missing = []
  for (const width of [390, 1536]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 1024 })
    for (const url of [
      '/',
      '/modules',
      '/modules/vision',
      '/modules/voice',
      '/modules/automation',
      '/modules/agents',
      '/modules/physical-ai',
      '/products',
      '/products/vision',
      '/products/reception',
      '/products/dispatch',
      '/products/reach',
      '/products/services',
      '/contact',
      '/privacy',
    ]) {
      await p.goto((process.env.TEST_URL || 'http://127.0.0.1:3001') + url)
      await p.waitForTimeout(100)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      for (const n of nodes)
        if (
          ['link', 'button', 'slider', 'switch', 'combobox', 'textbox', 'tab'].includes(n.role?.value) &&
          !n.name?.value
        )
          missing.push([url, width, n.role.value])
      assert.equal(nodes.filter((n) => n.role?.value === 'main').length, 1)
      assert.equal(
        nodes.filter(
          (n) =>
            n.role?.value === 'heading' &&
            n.properties.some((x) => x.name === 'level' && x.value.value === 1),
        ).length,
        1,
      )
    }
  }
  assert.deepEqual(missing, [])
  console.log(
    'Chrome accessibility tree: all tested controls named, one main and primary heading on each route.',
  )
} finally {
  await browser.close()
}
