import { chromium } from 'playwright'
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined })
try {
  for (const [width, height] of [
    [390, 844],
    [1536, 1024],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: width === 390,
      hasTouch: width === 390,
    })
    await p.addInitScript(() => {
      const metrics = (window.metrics = { lcp: 0, cls: 0, interaction: 0 })
      for (const type of ['largest-contentful-paint', 'layout-shift', 'event']) {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (type === 'largest-contentful-paint') metrics.lcp = e.startTime
            if (type === 'layout-shift' && !e.hadRecentInput) metrics.cls += e.value
            if (type === 'event' && e.interactionId)
              metrics.interaction = Math.max(metrics.interaction, e.duration)
          }
        }).observe({ type, buffered: true, durationThreshold: 16 })
      }
    })
    await p.goto((process.env.TEST_URL || 'http://127.0.0.1:3001') + '/')
    await p.waitForTimeout(2500)
    await p.getByRole('button', { name: 'Run demo' }).click()
    await p.waitForTimeout(500)
    await p.getByRole('button', { name: 'Pause' }).click()
    await p.waitForTimeout(500)
    console.log(width, await p.evaluate(() => window.metrics))
    await p.close()
  }
} finally {
  await browser.close()
}
