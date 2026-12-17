import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { chromium } from 'playwright'
const origin = process.env.TEST_URL || 'http://127.0.0.1:3001'
assert(['localhost', '127.0.0.1'].includes(new URL(origin).hostname))
assert(
  !process.env.FIREBASE_PROJECT_ID &&
    !process.env.ENQUIRY_WEBHOOK_URL &&
    !process.env.ENQUIRY_FROM_EMAIL &&
    !process.env.OPENAI_API_KEY,
  'Only run in an unconfigured preview',
)
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined })
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(7000)
  await p.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new Error('Storage is unavailable')
      },
    })
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia() {
          window.mic = true
          throw Error()
        },
      },
    })
  })
  await p.goto(origin + '/modules/voice')
  await p.getByText('Start voice demo').click()
  assert.equal(await p.evaluate(() => !!window.mic), false)
  await p.keyboard.press('Escape')
  await p.goto(origin + '/')
  assert.equal(await p.getByText('Skip intro').count(), 0)
  await p.goto(origin + '/contact?context=counter')
  await p.locator('input[name=name]').fill('آزمائش')
  await p.locator('input[name=email]').fill('test@example.invalid')
  await p.locator('textarea').fill('Synthetic data')
  await p.getByRole('button', { name: 'Send enquiry' }).click()
  await p.getByText('Sending is unavailable in this preview').waitFor()
  assert.equal(await p.locator('textarea').inputValue(), 'Synthetic data')
  assert(!p.url().includes('example.invalid'))
  const valid = {
    name: '試'.repeat(100),
    email: 'demo@example.invalid',
    message: 'x'.repeat(3000),
    id: randomUUID(),
    context: 'general',
  }
  const post = async (data) =>
    (await p.request.post(origin + '/api/enquiries', { headers: { Origin: origin }, data })).status()
  assert.equal(await post(valid), 503)
  for (const field of [
    { website: 'bot' },
    { name: 'x'.repeat(101) },
    { company: 'x'.repeat(161) },
    { message: 'x'.repeat(3001) },
    { email: 'a' },
    { context: 'unknown' },
    { message: '   ' },
    { id: 'bad' },
  ]) {
    assert.equal(await post({ ...valid, ...field }), 422)
  }
  assert.equal(await post({ ...valid, message: 'x'.repeat(26000) }), 413)
  console.log(
    'Blocked storage, unconfigured voice, copy fallback, Unicode, field limits and payload cap passed.',
  )
} finally {
  await browser.close()
}
