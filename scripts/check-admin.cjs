// Read-only check for the configured administrator. No password, sign-in or Firestore access.
const { sign } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { parseEnv } = require('node:util')

const root = resolve(__dirname, '..')
const identity = 'https://identitytoolkit.googleapis.com/v1/projects'
const oauth = 'https://oauth2.googleapis.com/token'
const encode = (data) => Buffer.from(JSON.stringify(data)).toString('base64url')

async function request(label, url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    })
    if (response.ok) return await response.json()
    console.error(label, 'returned HTTP', response.status)
  } catch {
    console.error(label, 'could not reach Google or read the response.')
  }
  process.exitCode = 1
}

async function check() {
  const uid = process.env.FIREBASE_ADMIN_UID?.trim()
  if (!uid) {
    console.error('Admin lookup skipped. FIREBASE_ADMIN_UID must be supplied by the hosting environment.')
    process.exitCode = 1
    return
  }
  const env = parseEnv(readFileSync(resolve(root, '.env.local'), 'utf8'))
  const project = env.FIREBASE_PROJECT_ID.trim()
  const apiKey = env.FIREBASE_WEB_API_KEY.trim()
  const key = JSON.parse(
    (
      env.FIREBASE_SERVICE_ACCOUNT_JSON ||
      readFileSync(resolve(root, env.GOOGLE_APPLICATION_CREDENTIALS), 'utf8')
    ).trim(),
  )
  if (
    !apiKey ||
    project !== 'olyss-92f67' ||
    key.project_id !== project ||
    key.type !== 'service_account'
  )
    throw Error()

  const config = await request('Web API key check', identity + '?key=' + encodeURIComponent(apiKey))
  if (config) {
    if (config.projectId === project) console.log('The web API key matches the configured project.')
    else if (/^\d+$/.test(config.projectId))
      console.log('Check the Firebase project number against', config.projectId)
    else {
      console.error('Check the web API key and Firebase project ID. Their projects differ.')
      process.exitCode = 1
    }
  }

  const now = Math.floor(Date.now() / 1000)
  const jwt =
    encode({ alg: 'RS256', typ: 'JWT', kid: key.private_key_id }) +
    '.' +
    encode({
      iss: key.client_email,
      aud: oauth,
      scope: 'https://www.googleapis.com/auth/identitytoolkit',
      iat: now,
      exp: now + 300,
    })
  const signature = sign('RSA-SHA256', Buffer.from(jwt), key.private_key).toString('base64url')
  const access = await request('Service account authorization', oauth, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt + '.' + signature,
    }),
  })
  if (!access?.access_token) return
  const result = await request(
    'Admin account lookup',
    identity +
      '/' +
      project +
      '/accounts:lookup?fields=users(localId,disabled,lastLoginAt,validSince,providerUserInfo(providerId))',
    {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + access.access_token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ localId: [uid] }),
    },
  )
  if (!result) return
  const account = result.users?.find((user) => user.localId === uid)
  if (!account) {
    console.error('The configured UID was not found in this Firebase project.')
    process.exitCode = 1
    return
  }
  console.log('The configured UID exists. Account enabled:', !account.disabled)
  console.log(
    'Password provider linked:',
    !!account.providerUserInfo?.some((provider) => provider.providerId === 'password'),
  )
  if (Number(account.lastLoginAt) > 0) {
    console.log('Last Firebase sign-in (UTC)', new Date(Number(account.lastLoginAt)).toISOString())
    if (Number(account.validSince) > Math.floor(Number(account.lastLoginAt) / 1000))
      console.log('Tokens from that sign-in were revoked. Sign in again.')
  } else console.log('No Firebase sign-in recorded.')
}
check().catch(() => {
  console.error('Check local Firebase settings and the service-account file.')
  process.exitCode = 1
})
