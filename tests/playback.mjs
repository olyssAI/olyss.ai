import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const baseURL = process.env.TEST_URL || 'http://127.0.0.1:3001'
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH })
try {
  const p = await browser.newPage({
    baseURL,
    viewport: { width: 1536, height: 1024 },
    reducedMotion: 'no-preference',
  })
  p.setDefaultTimeout(12000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const go = async (path) => {
    await p.goto('/modules/' + path, { timeout: 60000 })
    await p.waitForTimeout(350)
  }
  const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
  const waitFor = (text, timeout = 12000) =>
    p.getByText(text, { exact: false }).first().waitFor({ timeout })
  const sample = async (selector) => Number(await p.locator(selector).inputValue())
  await go('vision')
  await click('Run journey')
  await waitFor('Customer entered')
  await waitFor('Alex Morgan')
  await waitFor('Iced Spanish Latte')
  await click('Pause')
  const paused = await sample('.cameraView input')
  await p.waitForTimeout(450)
  assert.equal(await sample('.cameraView input'), paused)
  await click('Resume')
  await waitFor('Offer the usual?')
  await waitFor('Order synchronized')
  await waitFor('Offer prepared')
  await waitFor('Explore analytics')
  console.log('Timed café journey and progressive profile passed.')
  await go('agents')
  await click('Run agent')
  await waitFor('Listings searched')
  await click('Activity log DEMO')
  const time = await sample('.taskProgress input')
  await p.waitForTimeout(400)
  assert.equal(await sample('.taskProgress input'), time)
  await p.keyboard.press('Escape')
  await waitFor('Follow-up prepared', 20000)
  console.log('Agent actions and modal pause passed.')
  await go('automation?scenario=documents')
  await click('Run workflow')
  await waitFor('Approve $4,200?')
  await p.waitForTimeout(550)
  assert.equal(await p.locator('.node.done').count(), 3)
  await click('Approve')
  await waitFor('Simulation complete')
  assert.equal(await p.locator('.node.done').count(), 6)
  console.log('Approval gate and continuation passed.')
  await go('voice?scenario=restaurant')
  await click('Play sample')
  await p.locator('canvas').waitFor()
  await p.waitForTimeout(700)
  assert(
    await p.locator('canvas').evaluate((c) =>
      c
        .getContext('2d')
        .getImageData(0, 0, c.width, c.height)
        .data.some((x) => x > 0),
    ),
  )
  await click('Pause')
  await go('physical-ai?scenario=navigation')
  await click('Run simulation')
  await waitFor('Vehicle moving')
  const position = () => p.locator('.robotMedia>svg>g').last().getAttribute('transform')
  const from = await position()
  await p.waitForTimeout(900)
  assert.notEqual(from, await position())
  await waitFor('Vehicle docked')
  await go('physical-ai')
  await click('Run simulation')
  await waitFor('Parcel picked')
  await waitFor('Parcel placed')
  assert.deepEqual(errors, [])
  console.log('Canvas waveform, projected vehicle movement and robot playback passed.')
} finally {
  await browser.close()
}
