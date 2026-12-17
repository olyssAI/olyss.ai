import assert from 'node:assert/strict'
import http from 'node:http'
import next from 'next'
import { chromium } from 'playwright'

// Exercise the production page on loopback with synthetic configuration only.
Object.assign(process.env, {
  NODE_ENV: 'production',
  NEXT_TELEMETRY_DISABLED: '1',
  SITE_ORIGIN: '',
  URL: 'https://www.olyss.ai',
  FIREBASE_PROJECT_ID: 'test-only',
  FIREBASE_ADMIN_UID: 'test-admin',
  FIREBASE_WEB_API_KEY: 'test-key',
  FIREBASE_SERVICE_ACCOUNT_JSON: '{}',
})
const app = next({ dev: false, hostname: '127.0.0.1' })
await app.prepare()
const server = http.createServer(app.getRequestHandler())
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const origin = 'http://127.0.0.1:' + server.address().port

function get(host) {
  return new Promise((resolve, reject) => {
    http
      .get(origin + '/admin', { headers: { host } }, (res) => {
        res.resume()
        resolve(res)
      })
      .on('error', reject)
  })
}
let browser
try {
  const legacy = await get('olyss.netlify.app')
  assert.equal(legacy.statusCode, 307)
  assert.equal(legacy.headers.location, 'https://www.olyss.ai/admin')
  assert.equal((await get('www.olyss.ai')).statusCode, 200)
  assert.equal((await get('deploy-preview-1--olyss.netlify.app')).statusCode, 200)
  browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined })
  const page = await browser.newPage()
  const methods = []
  await page.route('**/api/admin*', (route) => {
    methods.push(route.request().method())
    return route.fulfill({ status: 401, json: {} })
  })
  await page.goto(origin + '/admin')
  await page.getByLabel('Email', { exact: true }).fill('test@example.invalid')
  await page.getByLabel('Password').fill('synthetic')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByText(/Sign-in failed/).waitFor({ timeout: 5000 })
  assert.deepEqual(methods, ['POST'])
  assert.equal((await fetch(origin + '/api/admin')).status, 401)
  console.log('Admin redirect, first login request and protected inbox passed.')
} finally {
  await browser?.close()
  server.close()
  await app.close()
}
