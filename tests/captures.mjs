import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'
const dir = 'qa/_refined/'
mkdirSync(dir, { recursive: true })
const baseURL = process.env.TEST_URL || 'http://127.0.0.1:3001'
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH })
try {
  const p = await browser.newPage({ baseURL })
  p.on('pageerror', (e) => console.log(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) console.log(r.url(), r.status())
  })
  await p.addInitScript(() => sessionStorage.setItem('olyss:seen', 'yes'))
  const paths = [
    '/',
    '/modules/vision',
    '/modules/agents',
    '/modules/automation',
    '/modules/voice',
    '/modules/physical-ai',
    '/modules',
    '/products',
    '/products/vision',
    '/products/reach',
    '/products/services',
  ]
  const shot = async (i, title = '') => {
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(450)
    const name = title || String(i)
    const file = dir + name + '.png'
    await p.screenshot({ path: file, fullPage: title !== '' })
    await sharp(file)
      .resize({ width: title ? 278 : 770 })
      .toFile(dir + 'sm' + name + '.png')
  }
  for (const [i, path] of paths.entries()) {
    await p.setViewportSize({ width: 1536, height: 1024 })
    await p.goto(path, { timeout: 60000 })
    await p.locator('h1').waitFor()
    await shot(i)
    await p.setViewportSize({ width: 390, height: 844 })
    await shot(i, 'mob' + i)
    console.log(i, path)
  }
} finally {
  await browser.close()
}
