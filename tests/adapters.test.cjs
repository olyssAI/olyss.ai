const { test } = require('node:test')
const assert = require('node:assert/strict')
const ts = require('typescript')
const { readFileSync } = require('node:fs')
const { createHmac, randomUUID, generateKeyPairSync } = require('node:crypto')
const path = require('node:path')
const vm = require('node:vm')

// Run the actual server handlers against in-memory providers. No network access.
const site = 'https://test.invalid'
function server(endpoint, provider, settings = {}, warn = () => {}) {
  const env = {
    SITE_ORIGIN: site,
    ENQUIRY_WEBHOOK_URL: site + '/inbox',
    ENQUIRY_WEBHOOK_SECRET: 'example',
    VOICE_DEMO_ENABLED: 'true',
    VOICE_MODEL: 'test-voice',
    OPENAI_API_KEY: 'synthetic',
    ...settings,
  }
  let hangup
  function load(file) {
    const js = ts.transpileModule(readFileSync(file + '.ts', 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    }).outputText
    const exports = {}
    function resolve(name) {
      if (name === 'next/server') return { after: (fn) => void fn() }
      if (name.startsWith('@/')) return load('src/' + name.slice(2))
      if (name.startsWith('.')) return load(path.join(path.dirname(file), name))
      return require(name)
    }
    vm.runInNewContext(js, {
      exports,
      require: resolve,
      process: { env },
      console: { warn },
      Buffer,
      Response,
      AbortSignal,
      FormData,
      URL,
      Headers,
      URLSearchParams,
      fetch: provider,
      setTimeout: (fn, ms) => {
        assert.equal(ms, 90000)
        hangup = fn
        return { unref() {} }
      },
    })
    return exports
  }
  const handlers = load('src/app/api/' + endpoint + '/route')
  return {
    call: (method, data, cookie = '', query = '', origin = site) =>
      handlers[method](
        new Request(site + '/api/' + endpoint + query, {
          method,
          headers: { Origin: origin, 'Content-Type': 'application/json', cookie },
          body: JSON.stringify(data),
        }),
      ),
    post: (data) =>
      handlers.POST(
        new Request(site + '/api/' + endpoint, {
          method: 'POST',
          headers: {
            Origin: site,
            'Content-Type': typeof data === 'string' ? 'application/sdp' : 'application/json',
          },
          body: typeof data === 'string' ? data : JSON.stringify(data),
        }),
      ),
    end: () => hangup(),
  }
}
test('webhook uses fixed destination, trims, signs and rejects in-flight duplicates', async () => {
  let release
  const held = new Promise((done) => {
    release = done
  })
  let received
  const ready = new Promise((done) => {
    received = done
  })
  const input = {
    name: '  Sample   ',
    email: 'sample@example.invalid',
    context: 'counter',
    message: '測試',
    id: randomUUID(),
  }
  const { post } = server('enquiries', async (url, init) => {
    assert.equal(url, site + '/inbox')
    assert.equal(init.headers['Idempotency-Key'], input.id)
    assert.equal(
      init.headers['X-Olyss-Signature'],
      createHmac('sha256', 'example').update(init.body).digest('hex'),
    )
    assert.equal(JSON.parse(init.body).name, 'Sample')
    assert.equal(JSON.parse(init.body).context, 'vision')
    received()
    await held
    return new Response(null, { status: 202 })
  })
  const first = post(input)
  await ready
  assert.equal((await post(input)).status, 409)
  release()
  assert.equal((await (await first).json()).accepted, true)
})
test('provider rejection does not report success', async () => {
  const { post } = server('enquiries', async () => new Response(null, { status: 500 }))
  assert.equal(
    (
      await post({
        name: 'test',
        email: 'sample@example.invalid',
        context: 'general',
        message: 'Synthetic',
        id: randomUUID(),
      })
    ).status,
    502,
  )
})
const mail = { ENQUIRY_FROM_EMAIL: 'forms@example.invalid', RESEND_API_KEY: 'synthetic' }
const enquiry = {
  name: 'Sample visitor',
  company: 'Sample company',
  email: 'visitor@example.invalid',
  message: 'Test message\nBcc: ignored@example.invalid',
  id: randomUUID(),
  context: 'general',
}
test('contact and custom service enquiries have a fixed email recipient and trusted headers', async () => {
  const requests = []
  const { post } = server(
    'enquiries',
    async (url, init) => {
      requests.push({ url, ...init })
      return Response.json({ id: 'mock-message-id' })
    },
    mail,
  )
  for (const context of ['general', 'services', 'reach']) {
    const id = randomUUID()
    const response = await post({ ...enquiry, context, id })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { accepted: true })
    const delivery = requests.at(-1)
    assert.equal(delivery.url, 'https://api.resend.com/emails')
    assert.equal(delivery.headers.Authorization, 'Bearer synthetic')
    assert.equal(delivery.headers['Idempotency-Key'], 'olyss-enquiry/' + id)
    const payload = JSON.parse(delivery.body)
    assert.deepEqual(payload.to, ['olysstech@gmail.com'])
    assert.equal(payload.from, mail.ENQUIRY_FROM_EMAIL)
    assert.equal(
      payload.subject,
      'Olyss enquiry — ' +
        { general: 'General enquiry', services: 'Custom AI services', reach: 'Olyss Reach' }[context],
    )
    assert.deepEqual(Object.keys(payload).sort(), ['from', 'subject', 'text', 'to'])
    for (const value of [id, enquiry.name, enquiry.email, enquiry.company, enquiry.message])
      assert(payload.text.includes(value))
  }
  assert.equal((await post({ ...enquiry, to: 'other@example.invalid' })).status, 422)
  assert.equal(requests.length, 3)
})
test('mail fails closed without credentials, rejects missing receipts and retries with one key', async () => {
  const keys = []
  const provider = async (_, init) => {
    keys.push(init.headers['Idempotency-Key'])
    if (keys.length === 1) return new Response(null, { status: 500 })
    if (keys.length === 2) return Response.json({})
    return Response.json({ id: 'mock-accepted' })
  }
  const disabled = server('enquiries', provider, { ENQUIRY_FROM_EMAIL: mail.ENQUIRY_FROM_EMAIL })
  assert.equal((await disabled.post(enquiry)).status, 503)
  assert.equal(keys.length, 0)
  const { post } = server('enquiries', provider, mail)
  for (const status of [502, 502, 200]) assert.equal((await post(enquiry)).status, status)
  assert.deepEqual(keys, Array(3).fill('olyss-enquiry/' + enquiry.id))
})
test('voice server controls configuration, enforces quota and hangs up at expiry', async () => {
  const paths = []
  const { post, end } = server('voice/session', async (url, init) => {
    paths.push(url)
    if (url.endsWith('/hangup')) return new Response()
    const config = JSON.parse(init.body.get('session'))
    assert.equal(config.tools.length, 0)
    assert.equal(config.model, 'test-voice')
    assert.equal(init.headers.Authorization, 'Bearer synthetic')
    return new Response('example-answer', { headers: { location: '/v1/realtime/calls/rtc_demo' } })
  })
  assert.equal((await post('bad')).status, 400)
  const offer = 'v=0\r\nm=audio 9 RTP/AVP 0\r\n'
  const res = await post(offer)
  assert.equal(await res.text(), 'example-answer')
  end()
  assert.ok(paths.at(-1).endsWith('/rtc_demo/hangup'))
  assert.equal((await post(offer + 'm=video 9 RTP/AVP 1')).status, 400)
  assert.equal((await post(offer)).status, 429)
})

const project = 'olyss-test'
const uid = 'only-admin'
const fixture = {
  FIREBASE_PROJECT_ID: project,
  FIREBASE_ADMIN_UID: uid,
  FIREBASE_WEB_API_KEY: 'test',
  ENQUIRY_WEBHOOK_URL: '',
  FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({
    type: 'service_account',
    project_id: project,
    client_email: 'service@example.invalid',
    private_key: generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({
      format: 'pem',
      type: 'pkcs8',
    }),
  }),
}
const oauth = 'https://oauth2.googleapis.com/token'
const base =
  'https://firestore.googleapis.com/v1/projects/' +
  project +
  '/databases/(default)/documents/olyssEnquiries'
const access = () => Response.json({ access_token: 'test-only', expires_in: 3600 })
const stamp = '2026-12-01T10:00:00.000Z'
function document() {
  const { id, ...data } = enquiry
  return {
    name: base + '/' + id,
    createTime: stamp,
    updateTime: stamp,
    fields: Object.fromEntries(
      Object.entries({ ...data, status: 'New' }).map(([k, stringValue]) => [k, { stringValue }]),
    ),
  }
}
test('Firestore saves once, ignores retries after resolution and never acknowledges a failed write', async () => {
  let saved,
    notifications = 0
  const provider = async (url, init) => {
    if (url === oauth) {
      assert.equal(init.body.get('assertion').split('.').length, 3)
      return access()
    }
    if (url === 'https://api.resend.com/emails') {
      notifications++
      return new Response(null, { status: 500 })
    }
    assert.equal(init.headers.Authorization, 'Bearer test-only')
    if (init.method === 'GET') {
      assert.equal(url, base + '/' + enquiry.id)
      return Response.json(saved)
    }
    assert.equal(url, base + '?documentId=' + enquiry.id)
    assert.equal(init.method, 'POST')
    if (saved) return new Response(null, { status: 409 })
    saved = { ...document(), ...JSON.parse(init.body) }
    return Response.json(saved)
  }
  const { post } = server('enquiries', provider, { ...fixture, ...mail })
  assert.equal((await post(enquiry)).status, 200)
  assert.equal(saved.fields.status.stringValue, 'New')
  assert.equal(saved.fields.message.stringValue, enquiry.message)
  assert.ok(saved.fields.submittedAt.timestampValue)
  assert.equal(saved.fields.website, undefined)
  saved.fields.status.stringValue = 'Resolved'
  assert.equal((await post(enquiry)).status, 200)
  assert.equal((await post({ ...enquiry, message: 'changed' })).status, 409)
  assert.equal(saved.fields.status.stringValue, 'Resolved')
  assert.equal(notifications, 1)
  const noMail = server(
    'enquiries',
    async (url) => (url === oauth ? access() : Response.json(document())),
    fixture,
  )
  assert.equal((await noMail.post(enquiry)).status, 200)
  const failed = server(
    'enquiries',
    async (url) => (url === oauth ? access() : new Response(null, { status: 403 })),
    fixture,
  )
  assert.equal((await failed.post(enquiry)).status, 502)
  const partial = server('enquiries', provider, { ...fixture, FIREBASE_SERVICE_ACCOUNT_JSON: '' })
  assert.equal((await partial.post(enquiry)).status, 503)
})
test('Netlify primary URL works without SITE_ORIGIN and still enforces the exact origin', async () => {
  const origin = 'https://www.olyss.ai'
  let calls = 0
  const provider = async () => {
    calls++
    return new Response(null, { status: 400 })
  }
  const settings = { ...fixture, SITE_ORIGIN: undefined, URL: origin + '/' }
  const auth = server('admin', provider, settings)
  const credentials = { email: 'sample@example.invalid', password: 'synthetic' }
  assert.equal((await auth.call('GET')).status, 401)
  for (const other of [
    'https://olyss.netlify.app',
    'https://www.olyss.ai.example.com',
    'https://olyss.ai',
  ]) {
    assert.equal((await auth.call('POST', credentials, '', '', other)).status, 403)
  }
  assert.equal((await auth.call('POST', credentials, '', '', origin)).status, 401)
  assert.equal(calls, 1)
  const form = server(
    'enquiries',
    async (url) => (url === oauth ? access() : Response.json(document())),
    settings,
  )
  assert.equal((await form.call('POST', enquiry, '', '', origin)).status, 200)
  const explicit = server('admin', provider, { ...settings, SITE_ORIGIN: site })
  assert.equal((await explicit.call('DELETE', undefined, '', '', origin)).status, 403)
  assert.equal((await explicit.call('DELETE')).status, 200)
})
test('misconfigured origins and missing Firebase values are diagnosed separately', async () => {
  for (const [settings, category, key] of [
    [{ SITE_ORIGIN: undefined, URL: undefined }, 'SITE_ORIGIN', 'SITE_ORIGIN'],
    [{ SITE_ORIGIN: '', URL: 'https://olyss.ai.example.invalid' }, 'SITE_ORIGIN', 'SITE_ORIGIN'],
    [{ SITE_ORIGIN: 'www.olyss.ai', URL: 'https://olyss.ai' }, 'SITE_ORIGIN', 'SITE_ORIGIN'],
    [{ FIREBASE_ADMIN_UID: ' ' }, 'FIREBASE', 'FIREBASE_ADMIN_UID'],
    [{ FIREBASE_WEB_API_KEY: '' }, 'FIREBASE', 'FIREBASE_WEB_API_KEY'],
    [{ FIREBASE_PROJECT_ID: 'bad ID' }, 'FIREBASE', 'FIREBASE_PROJECT_ID'],
    [{ FIREBASE_SERVICE_ACCOUNT_JSON: ' ' }, 'FIREBASE', 'FIREBASE_SERVICE_ACCOUNT_JSON'],
  ]) {
    const warnings = []
    const auth = server(
      'admin',
      () => assert.fail('Unexpected network call'),
      { ...fixture, ...settings },
      (...args) => warnings.push(args.join(' ')),
    )
    const res = await auth.call('GET')
    assert.equal(res.status, 503)
    assert.deepEqual(await res.json(), { code: category })
    assert.deepEqual(warnings, ['[admin-config] Missing or invalid settings ' + key])
  }
})
test('admin access requires a UID supplied by the function environment', async () => {
  let calls = 0
  const provider = async () => {
    calls++
    return new Response(null, { status: 400 })
  }
  const missing = server('admin', provider, { ...fixture, FIREBASE_ADMIN_UID: undefined })
  assert.equal((await missing.call('GET')).status, 503)
  assert.equal((await missing.post({ email: 'sample@example.invalid', password: 'test' })).status, 503)
  const configured = server('admin', provider, fixture)
  assert.equal((await configured.call('GET')).status, 401)
  assert.equal(calls, 0)
})
test('admin errors identify the failing step in server logs without disclosing private data', async () => {
  const credentials = { email: 'sample@example.invalid', password: 'private-test-password' }
  const warnings = []
  let signIn
  const { post } = server(
    'admin',
    async (url) => {
      if (url.includes('accounts:lookup?'))
        return Response.json({ error: { message: 'INVALID_ID_TOKEN' } }, { status: 400 })
      return signIn
    },
    fixture,
    (...args) => warnings.push(args.join(' ')),
  )
  for (const [payload, providerStatus, expected, category] of [
    [
      { error: { message: 'INVALID_LOGIN_CREDENTIALS : ' + credentials.email } },
      400,
      401,
      'sign-in/INVALID_LOGIN_CREDENTIALS',
    ],
    [{ localId: 'different', idToken: 'private-token' }, 200, 401, 'ADMIN_UID_MISMATCH'],
    [{ localId: uid, idToken: 'aa.bb.cc' }, 200, 401, 'lookup/INVALID_ID_TOKEN'],
    [{ error: { message: credentials.password } }, 400, 401, 'sign-in/HTTP_400'],
    [
      { error: { message: 'API key not valid', details: [{ reason: 'API_KEY_INVALID' }] } },
      400,
      502,
      'sign-in/API_KEY_INVALID',
    ],
    [
      { error: { message: 'TOO_MANY_ATTEMPTS_TRY_LATER' } },
      400,
      429,
      'sign-in/TOO_MANY_ATTEMPTS_TRY_LATER',
    ],
  ]) {
    signIn = Response.json(payload, { status: providerStatus })
    const res = await post(credentials)
    assert.equal(res.status, expected)
    assert.equal(res.headers.get('set-cookie'), null)
    assert.deepEqual(await res.json(), {})
    assert.deepEqual(warnings.splice(0), ['[admin-auth] ' + category])
  }
})
test('password acceptance alone cannot issue an admin session for another project or provider', async () => {
  const now = Math.floor(Date.now() / 1000)
  const credentials = { email: 'sample@example.invalid', password: 'private-test-password' }
  const warnings = []
  let overrides
  const { post } = server(
    'admin',
    async (url) => {
      if (url.includes('accounts:lookup?'))
        return Response.json({
          users: [{ localId: uid, email: credentials.email, validSince: String(now - 1) }],
        })
      const claims = {
        sub: uid,
        aud: project,
        iss: 'https://securetoken.google.com/' + project,
        auth_time: now,
        exp: now + 3600,
        firebase: { sign_in_provider: 'password' },
        ...overrides,
      }
      return Response.json({
        localId: uid,
        idToken: 'aa.' + Buffer.from(JSON.stringify(claims)).toString('base64url') + '.bb',
      })
    },
    { ...fixture, FIREBASE_PROJECT_ID: ' ' + project + ' ', FIREBASE_ADMIN_UID: uid + '\r\n' },
    (...args) => warnings.push(args.join(' ')),
  )
  for (const [claims, reason] of [
    [{ aud: 'another-project' }, 'TOKEN_PROJECT_MISMATCH'],
    [{ firebase: { sign_in_provider: 'google.com' } }, 'PROVIDER_MISMATCH'],
    [{ auth_time: now - 30 }, 'TOKEN_EXPIRED_OR_REVOKED'],
    [{ sub: 'other' }, 'TOKEN_UID_MISMATCH'],
  ]) {
    overrides = claims
    const res = await post(credentials)
    assert.equal(res.status, 401)
    assert.equal(res.headers.get('set-cookie'), null)
    assert.deepEqual(warnings.splice(0), ['[admin-auth] ' + reason])
  }
  overrides = {}
  const ok = await post(credentials)
  assert.equal(ok.status, 200)
  assert.ok(ok.headers.get('set-cookie'))
  assert.equal(warnings.length, 0)
})
test('only the active Firebase admin can page through enquiries and edit a matching status version', async () => {
  const now = Math.floor(Date.now() / 1000)
  const token =
    'aa.' +
    Buffer.from(
      JSON.stringify({
        sub: uid,
        aud: project,
        iss: 'https://securetoken.google.com/' + project,
        exp: now + 3600,
        auth_time: now,
        firebase: { sign_in_provider: 'password' },
      }),
    ).toString('base64url') +
    '.bb'
  const account = { localId: uid, email: 'admin@example.invalid', disabled: false }
  const credentials = { email: account.email, password: 'synthetic' }
  let calls = 0,
    stale = false
  const { call } = server(
    'admin',
    async (url, init) => {
      if (url === oauth) return access()
      if (url.includes('accounts:signInWithPassword?'))
        return Response.json({ localId: account.localId, idToken: token })
      if (url.includes('accounts:lookup?')) {
        if (JSON.parse(init.body).idToken !== token) return new Response(null, { status: 400 })
        return Response.json({ users: [account] })
      }
      calls++
      const query = new URL(url).searchParams
      assert.ok(url.startsWith(base))
      if (init.method === 'GET') {
        assert.equal(query.get('pageToken'), 'example/2+')
        assert.equal(query.get('orderBy'), 'submittedAt desc')
        return Response.json({ documents: [document()], nextPageToken: 'next' })
      }
      assert.equal(query.get('updateMask.fieldPaths'), 'status')
      assert.equal(query.get('currentDocument.updateTime'), stamp)
      assert.equal(init.method, 'PATCH')
      const { fields } = JSON.parse(init.body)
      assert.deepEqual(fields, { status: { stringValue: 'Resolved' } })
      if (stale) return new Response(null, { status: 412 })
      const doc = document()
      doc.fields.status = fields.status
      return Response.json(doc)
    },
    fixture,
  )
  const body = { id: enquiry.id, version: stamp, status: 'Resolved' }
  assert.equal((await call('GET')).status, 401)
  assert.equal((await call('PATCH', body)).status, 401)
  assert.equal((await call('POST', credentials, '', '', 'https://other.invalid')).status, 403)
  account.localId = 'other'
  assert.equal((await call('POST', credentials)).status, 401)
  account.localId = uid
  const login = await call('POST', credentials)
  assert.equal(login.status, 200)
  const header = login.headers.get('set-cookie')
  for (const part of ['__Host-', 'HttpOnly', 'Secure', 'SameSite=Strict'])
    assert.ok(header.includes(part))
  const cookie = header.split(';')[0]
  assert.equal((await call('GET', undefined, cookie + 'changed')).status, 401)
  account.disabled = true
  assert.equal((await call('GET', undefined, cookie)).status, 401)
  account.disabled = false
  account.validSince = String(now + 1)
  assert.equal((await call('GET', undefined, cookie)).status, 401)
  account.validSince = String(now)
  assert.equal((await call('PATCH', body, cookie, '', 'https://other.invalid')).status, 403)
  assert.equal((await call('PATCH', { ...body, message: 'edit' }, cookie)).status, 400)
  assert.equal(calls, 0)
  const res = await call('GET', undefined, cookie, '?cursor=example%2F2%2B')
  assert.equal(res.status, 200)
  assert.match(res.headers.get('cache-control'), /no-store/)
  const page = await res.json()
  assert.equal(page.entries[0].message, enquiry.message)
  assert.equal(page.next, 'next')
  assert.equal((await (await call('PATCH', body, cookie)).json()).status, 'Resolved')
  stale = true
  assert.equal((await call('PATCH', body, cookie)).status, 409)
  assert.match((await call('DELETE', undefined, cookie)).headers.get('set-cookie'), /Max-Age=0/)
  assert.equal(calls, 3)
})
