import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH })
const baseURL = process.env.TEST_URL || 'http://127.0.0.1:3001'
assert(['127.0.0.1', 'localhost'].includes(new URL(baseURL).hostname))
const p = await browser.newPage({
  baseURL,
  viewport: { width: 1536, height: 1024 },
  reducedMotion: 'reduce',
})
const errors = []
p.setDefaultTimeout(12000)
p.on('pageerror', (e) => errors.push(e.message))
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url())
})
p.on('request', (r) => {
  if (r.method() === 'POST' && !r.url().includes('/api/enquiries')) errors.push(r.url())
})
const dir = 'qa/_refined/'
mkdirSync(dir, { recursive: true })
const go = async (path) => {
  await p.goto(path, { timeout: 60000 })
  await p.waitForTimeout(500)
}
const shot = async (name, fullPage = false) => {
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(300)
  const png = await p.screenshot({ fullPage })
  await sharp(png)
    .resize({ width: p.viewportSize().width >= 768 ? 810 : 330 })
    .toFile(dir + 'sm' + name + '.png')
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
}
const picker = (name) => p.getByRole('combobox', { name, exact: true })
const choose = async (name, index) => {
  await picker(name).click()
  await p.getByRole('option').nth(index).click()
}
const expect = async (text) => p.getByText(text, { exact: false }).first().waitFor()
try {
  await go('/')
  await picker('Intelligence scenario').click()
  await shot('pickHome')
  await p.keyboard.press('End')
  await p.keyboard.press('Enter')
  await expect('Parcel reaches line')
  await picker('Intelligence scenario').click()
  await p.keyboard.press('Escape')
  assert.equal(await p.getByRole('listbox').count(), 0)
  await go('/modules/vision')
  const industry = picker('Industry')
  await industry.click()
  await shot('pickIndustry')
  await p.keyboard.press('m')
  await p.keyboard.press('a')
  await p.keyboard.press('n')
  await p.keyboard.press('Enter')
  await expect('Manufacturing')
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Industry')
  await industry.click()
  await p.locator('h1').click()
  assert.equal(await p.getByRole('listbox').count(), 0)
  await go('/products')
  assert.equal(await p.locator('.product').count(), 4)
  await shot('catalogue', true)
  await p.locator('.product[href="/products/reach"]').click()
  await expect('AI visibility')
  await shot('reach', true)
  for (let i = 0; i < 4; i++) {
    await choose('Store source', i)
    await choose('Sample product', i % 3)
    for (const channel of ['ChatGPT', 'Claude', 'Gemini']) {
      await p.getByRole('button', { name: channel }).click()
      assert.match(await p.locator('.visibility svg').getAttribute('aria-label'), new RegExp(channel))
    }
    const before = await p.locator('.listingTitle').innerText()
    const rate = await p.locator('.reachScore').innerText()
    await p.getByText('Preview suggested edit').click()
    assert.notEqual(await p.locator('.listingTitle').innerText(), before)
    assert.equal(await p.locator('.reachScore').innerText(), rate)
    await p.getByText('Undo sample edit').click()
    assert.equal(await p.locator('.listingTitle').innerText(), before)
  }
  await p.getByText('Discuss Olyss Reach').click()
  await expect('What do you sell')
  await go('/products/services')
  await shot('service', true)
  await p.locator('input[name=name]').fill('Test')
  await p.locator('input[name=email]').fill('sample@example.invalid')
  await p.locator('textarea').fill('A fictional idea')
  let payload
  await p.route('**/api/enquiries', (r) => {
    payload = r.request().postDataJSON()
    return r.fulfill({ json: { accepted: true } })
  })
  await p.getByText('Send enquiry').click()
  await expect('received your enquiry')
  assert.equal(payload.context, 'services')
  assert.equal(payload.message, 'A fictional idea')
  await go('/products/dispatch')
  await expect('Olyss Dispatch')
  await p.setViewportSize({ width: 390, height: 844 })
  await go('/modules/vision')
  await industry.click()
  await shot('mobileMenu')
  await p.getByRole('option').nth(1).click()
  await expect('Retail Stores')
  await go('/products/reach')
  await shot('mobileReach', true)
  await choose('Store source', 2)
  await expect('WooCommerce store')
  await go('/products/services')
  await shot('mobileService', true)
  assert.deepEqual(errors, [])
  console.log(
    'Themed selectors, catalogue, simulated reach analysis, custom project enquiries and phone layouts passed.',
  )
} finally {
  await browser.close()
}
