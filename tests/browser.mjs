import { chromium, webkit, firefox } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const base = process.env.TEST_URL || 'http://127.0.0.1:3001'
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname))
const engine = process.env.ENGINE || 'chromium'
const browser = await { chromium, webkit, firefox }[engine].launch({
  executablePath: process.env.BROWSER_PATH || undefined,
})
mkdirSync('qa/_test', { recursive: true })
const ctx = await browser.newContext({ baseURL: base, viewport: { width: 1536, height: 1024 } })
const page = await ctx.newPage()
page.setDefaultTimeout(9000)
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('response', (res) => {
  if (res.status() >= 400 && !res.url().includes('/api/') && !res.url().includes('missing'))
    errors.push(res.url())
})
const goto = async (path) => {
  await page.goto(path, { waitUntil: 'load', timeout: 45000 })
  await page.waitForTimeout(350)
}
const button = (name) => page.getByRole('button', { name, exact: true }).first()
const click = async (name) => button(name).click()
const visible = async (text) =>
  page.getByText(text, { exact: true }).first().waitFor({ state: 'visible' })
const range = async (label, n) =>
  page.getByRole('slider', { name: label }).evaluate((el, n) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, n)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }, n)
try {
  console.log(engine, browser.version())
  if (process.argv.includes('--sizes')) {
    for (const url of [
      '/',
      '/modules',
      '/modules/vision',
      '/modules/voice',
      '/modules/agents',
      '/modules/automation',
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
      await goto(url)
      if (await button('Skip intro').isVisible()) await click('Skip intro')
      await page.evaluate(() =>
        Promise.allSettled(
          [...document.images].map((img) => {
            img.loading = 'eager'
            return img.decode()
          }),
        ),
      )
      for (const [width, height] of [
        [1920, 1080],
        [1536, 1024],
        [1440, 900],
        [1366, 768],
        [1280, 800],
        [1024, 768],
        [768, 1024],
        [430, 932],
        [390, 844],
        [375, 812],
        [360, 800],
        [320, 568],
        [844, 390],
      ]) {
        await page.setViewportSize({ width, height })
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(60)
        const issues = await page.evaluate(() => {
          const bad = []
          if (document.documentElement.scrollWidth > innerWidth + 1)
            bad.push('overflow ' + document.documentElement.scrollWidth)
          const visible = (x) => x.getBoundingClientRect().width > 0
          if ([...document.querySelectorAll('h1')].filter(visible).length !== 1) bad.push('heading')
          for (const el of document.querySelectorAll('button,a,input,textarea')) {
            if (!visible(el) || el.closest('.tabs,.skip,.trap')) continue
            const { left, right } = el.getBoundingClientRect()
            if (left < -1 || right > innerWidth + 1) bad.push(el.outerHTML.slice(0, 60))
          }
          return bad
        })
        if (issues.length) errors.push([url, width, ...issues])
        if (width === 390 || (url === '/' && width === 1536))
          await page.screenshot({
            fullPage: true,
            path: 'qa/_test/' + url.replaceAll('/', '_') + width + '.png',
          })
      }
      console.log(url, errors.length)
    }
  } else {
    if (!process.argv.includes('--from-voice')) {
      await goto('/')
      if (await button('Skip intro').isVisible()) await click('Skip intro')
      await page.reload()
      await page.waitForTimeout(450)
      assert.equal(await button('Skip intro').count(), 0)
      await click('Run demo')
      await page.waitForTimeout(600)
      await click('Pause')
      await click('Resume')
      await button('Replay demo').waitFor({ timeout: 12000 })
      assert.equal(await page.locator('.event').count(), 3)
      console.log('intro and café playback')
      await page.getByText('Explore modules').click()
      await page.locator('.option a').nth(1).focus()
      await visible('Open Voice')
      await page.locator('.option a').first().click()
      await visible('Run journey')
      await page.getByText('Pickup detection', { exact: false }).click()
      await visible('Open Agents')
      await range('Detection time', 1)
      assert.equal(await page.locator('.box').count(), 0)
      await range('Detection time', 8)
      for (const n of ['Show detections', 'Pickup zone'])
        await page.getByRole('switch', { name: n }).click()
      await click('Enlarge viewer')
      await page.keyboard.press('Escape')
      await page.getByText('Open Agents').click()
      await visible('Open Automation')
      await goto('/modules/agents?scenario=unmatched')
      await visible('Try sample order')
      assert.equal(await page.getByText('Open Automation').count(), 0)
      await goto('/modules/automation?scenario=pickup')
      const sw = page.getByRole('switch')
      for (const [a, b] of [
        [true, true],
        [true, false],
        [false, false],
        [false, true],
      ]) {
        for (const [i, x] of [a, b].entries())
          if ((await sw.nth(i).getAttribute('aria-checked')) !== String(x)) await sw.nth(i).click()
        assert.equal(await button('Run workflow').isDisabled(), !a && !b)
        if (a || b) {
          await click('Run workflow')
          await button('Run workflow').waitFor()
          assert.equal(await page.locator('.output .lucide-check').count(), +a + +b)
        }
      }
      console.log('vision, exception and workflow branches')
    }
    await goto('/modules/voice')
    await click('Play sample')
    await click('Pause')
    await range('Sample time', 11)
    await page.getByText('Two in the afternoon, please.').waitFor()
    await click('Start voice demo')
    await click('2 PM')
    await page.keyboard.press('Escape')
    await goto('/modules/physical-ai')
    await click('Decide')
    await page.locator('.robotMedia svg[role=img]').waitFor()
    await page.screenshot({ path: 'qa/_test/pick.png' })
    await click('Act')
    await visible('Parcel placed')
    await click('Reset')
    await visible('Parcel located')
    await goto('/?industry=retail#use-cases')
    await range('Alert at', 5)
    await visible('Manager alert simulated')
    await range('Alert at', 6)
    await visible('No alert needed')
    for (const name of ['Cafés', 'Clinics', 'Logistics', 'Retail'])
      await page.getByRole('tab', { name }).click()
    await page.getByText('Try this workflow').click()
    await page.waitForURL(/scenario=retail&limit=6/)
    await page.getByText('Open Automation').click()
    await visible('No alert needed')
    assert(!(await page.locator('main').innerText()).includes('#042'))
    console.log('voice alternatives, sorting and retail')
    await goto('/products')
    for (const [name, n] of [
      ['Retail', 2],
      ['Operations', 3],
      ['Hospitality', 2],
      ['E-commerce', 1],
      ['Services', 1],
      ['All', 4],
    ]) {
      await page.getByRole('link', { name, exact: true }).click()
      await page.waitForFunction((n) => document.querySelectorAll('.product').length === n, n)
    }
    await page.locator('.product').first().click()
    await page.getByText('Discuss this idea').click()
    await visible('Send enquiry')
    await click('Send enquiry')
    assert.equal(await page.evaluate(() => document.activeElement.name), 'name')
    await page.locator('input[name=name]').fill('测试 Sample')
    await page.locator('input[name=email]').fill('invalid')
    await page.locator('textarea').fill('Synthetic test')
    await click('Send enquiry')
    await visible('Enter a valid work email.')
    await page.locator('input[name=email]').fill('sample@example.invalid')
    await page.locator('.context').click()
    await click('Café pickup demo')
    assert.equal(await page.locator('textarea').inputValue(), 'Synthetic test')
    let requests = []
    await page.route('**/api/enquiries', async (r) => {
      requests.push(r.request().postDataJSON())
      await new Promise((done) => setTimeout(done, 300))
      await r.fulfill({
        status: requests.length === 1 ? 503 : requests.length === 2 ? 502 : 200,
        json: { accepted: requests.length === 3 },
      })
    })
    await button('Send enquiry').dblclick()
    await visible('Copy enquiry')
    assert.equal(requests.length, 1)
    await click('Send enquiry')
    await click('Retry')
    await visible('Thanks. We’ve received your enquiry.')
    assert.equal(new Set(requests.map((x) => x.id)).size, 1)
    assert.equal(requests[0].context, 'cafe-pickup')
    console.log('products, form and retry')
    const res = await page.request.post('/api/enquiries', { data: {}, headers: { Origin: base } })
    assert.equal(res.status(), 422)
    assert.equal(
      (
        await page.request.post('/api/enquiries', {
          data: {},
          headers: { Origin: 'https://example.invalid' },
        })
      ).status(),
      403,
    )
    for (const path of ['/products/missing', '/modules/missing', '/missing'])
      assert.equal((await page.request.get(path)).status(), 404)
    await page.setViewportSize({ width: 390, height: 844 })
    await goto('/modules/vision')
    await click('Activity')
    await page.getByRole('dialog').getByText('Customer recognized').waitFor()
    await page.keyboard.press('Escape')
    assert.equal(await page.evaluate(() => document.activeElement.innerText.trim()), 'Activity')
    await click('Open menu')
    await page.getByRole('dialog').getByText('Products').click()
    await page.waitForURL('**/products')
    await page.goBack()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await goto('/')
    await click('Run demo')
    await visible('Replay demo')
    console.log('validation, 404s, mobile focus and low motion')
  }
  if (errors.length) console.log(JSON.stringify(errors))
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
