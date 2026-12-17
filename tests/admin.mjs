import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
const origin = process.env.TEST_URL || 'http://127.0.0.1:3001'
assert(['127.0.0.1', 'localhost'].includes(new URL(origin).hostname))
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined })
const output = 'qa/_admin'
await mkdir(output, { recursive: true })
try {
  for (const width of [1440, 390, 320]) {
    const p = await browser.newPage({ viewport: { width, height: 900 } })
    p.setDefaultTimeout(6000)
    let signed = false
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const entry = {
      id: randomUUID(),
      name: 'Sam Taylor',
      company: 'Example Studio',
      email: 'sample@example.invalid',
      context: 'services',
      message:
        'Could you connect our store to a multilingual support agent?\n\nWe use Shopify and would like a handover to our team.',
      status: 'New',
      createdAt: '2026-10-01T10:00:00Z',
      version: '2026-10-01T10:00:00Z',
    }
    const other = {
      ...entry,
      id: randomUUID(),
      name: 'Lee Wilson',
      context: 'reach',
      status: 'In progress',
    }
    const admin = 'admin@example.invalid'
    await p.route('**/api/admin*', async (route) => {
      const req = route.request()
      const send = (status, json = {}) => route.fulfill({ status, json })
      if (req.method() === 'POST') {
        signed = req.postDataJSON().password === 'synthetic'
        return send(signed ? 200 : 401)
      }
      if (req.method() === 'DELETE') {
        signed = false
        return send(200)
      }
      if (!signed) return send(401)
      if (req.method() === 'PATCH') {
        const { id, version, status } = req.postDataJSON()
        assert.equal(id, entry.id)
        assert.equal(version, entry.version)
        entry.status = status
        return send(200, entry)
      }
      const next = new URL(req.url()).searchParams.get('cursor')
      return send(200, {
        entries: next ? [{ ...other, name: 'Previous visitor' }] : [entry, other],
        next: next ? '' : 'next/1+',
        expiresAt: Date.now() + 180000,
        email: admin,
      })
    })
    const btn = (name) => p.getByRole('button', { name, exact: true })
    const capture = async (label) => {
      await p.evaluate(() => document.fonts.ready)
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await p.screenshot({ path: output + '/' + label + '-' + width + '.png', fullPage: true })
    }
    await p.goto(origin + '/admin')
    assert.match(await p.locator('meta[name=robots]').getAttribute('content'), /noindex/)
    await btn('Sign in').waitFor()
    await capture('login')
    for (const password of ['bad', 'synthetic']) {
      await p.getByLabel('Email', { exact: true }).fill(admin)
      await p.getByLabel('Password').fill(password)
      await btn('Sign in').click()
      if (password === 'bad') await p.getByText(/Sign-in failed/).waitFor()
    }
    await p.getByText('Sam Taylor', { exact: true }).first().waitFor()
    await capture('inbox')
    await p.locator('.admin-rows button').first().click()
    await btn('Resolved').click()
    await p.getByText('Status saved.').waitFor()
    assert.equal(entry.status, 'Resolved')
    await capture('message')
    if (width < 800) await btn('Inbox').click()
    await btn('Next page').click()
    await p.locator('.admin-rows').getByText('Previous visitor').waitFor()
    await btn('Previous page').click()
    await p.locator('.admin-rows').getByText('Sam Taylor').waitFor()
    await btn('Refresh').click()
    await btn('Sign out').click()
    await btn('Sign in').waitFor()
    assert.equal(signed, false)
    assert.equal(await p.getByText('Sam Taylor').count(), 0)
    assert.deepEqual(errors, [])
    await p.close()
    console.log('Admin passed at ' + width + 'px')
  }
} finally {
  await browser.close()
}
