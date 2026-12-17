import { storageConfigIssues } from './firestore'
import { siteOrigin } from './site-origin'
const apiKey = process.env.FIREBASE_WEB_API_KEY?.trim()
const uid = process.env.FIREBASE_ADMIN_UID?.trim()
const project = process.env.FIREBASE_PROJECT_ID?.trim()
export const adminConfigIssues = [
  !siteOrigin && 'SITE_ORIGIN',
  ...storageConfigIssues,
  !apiKey && 'FIREBASE_WEB_API_KEY',
  !uid && 'FIREBASE_ADMIN_UID',
].filter(Boolean)
export const adminReady = adminConfigIssues.length === 0
const secure = siteOrigin?.startsWith('https://') || process.env.NODE_ENV === 'production'
export const cookieName = secure ? '__Host-olyss-admin' : 'olyss-admin'
export function sessionCookie(token = '', seconds = 0) {
  return (
    cookieName +
    '=' +
    token +
    '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' +
    seconds +
    (secure ? '; Secure' : '')
  )
}
async function auth(operation: 'lookup' | 'signInWithPassword', params: object) {
  return fetch(
    'https://identitytoolkit.googleapis.com/v1/accounts:' +
      operation +
      '?key=' +
      encodeURIComponent(apiKey!),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    },
  )
}
// Log only fixed categories, never Firebase messages, credentials, identifiers or tokens.
function denied(reason: string) {
  console.warn('[admin-auth]', reason)
  return null
}

export class AuthThrottled extends Error {}

const accountErrors = new Set([
  'INVALID_LOGIN_CREDENTIALS',
  'INVALID_PASSWORD',
  'EMAIL_NOT_FOUND',
  'INVALID_EMAIL',
  'USER_DISABLED',
  'INVALID_ID_TOKEN',
  'TOKEN_EXPIRED',
])
const providerErrors = new Set([
  'OPERATION_NOT_ALLOWED',
  'PASSWORD_LOGIN_DISABLED',
  'CONFIGURATION_NOT_FOUND',
  'API_KEY_INVALID',
  'API_KEY_SERVICE_BLOCKED',
  'API_KEY_HTTP_REFERRER_BLOCKED',
  'API_KEY_IP_ADDRESS_BLOCKED',
  'SERVICE_DISABLED',
  'TOO_MANY_ATTEMPTS_TRY_LATER',
  'MISSING_RECAPTCHA_TOKEN',
  'INVALID_RECAPTCHA_TOKEN',
  'CAPTCHA_CHECK_FAILED',
  'MISSING_CLIENT_TYPE',
])
async function rejected(response: Response, stage: 'sign-in' | 'lookup') {
  const payload = await response.json().catch(() => null)
  const message = payload?.error?.message
  const reason = [
    payload?.error?.details?.[0]?.reason,
    typeof message === 'string' && message.split(/[ :]/)[0],
  ].find((item) => providerErrors.has(item) || accountErrors.has(item))
  denied(stage + '/' + (reason || 'HTTP_' + response.status))
  if (response.status === 429 || reason === 'TOO_MANY_ATTEMPTS_TRY_LATER') throw new AuthThrottled()
  if ((response.status === 401 || response.status === 400) && !providerErrors.has(reason)) return null
  throw Error('Firebase Auth unavailable')
}

// Only Firebase can authenticate this token. Local claims are additional constraints after lookup.
async function verify(token: string, signingIn = false) {
  const refuse = (reason: string) => (signingIn ? denied(reason) : null)
  if (
    !adminReady ||
    !token ||
    token.length > 8192 ||
    !/^[-_a-zA-Z0-9]+\.[-_a-zA-Z0-9]+\.[-_a-zA-Z0-9]+$/.test(token)
  )
    return refuse('INVALID_TOKEN_FORMAT')
  const response = await auth('lookup', { idToken: token })
  if (!response.ok && signingIn) return rejected(response, 'lookup')
  if (response.status === 400 || response.status === 401) return null
  if (!response.ok) throw Error('Firebase Auth unavailable')
  const account = (await response.json()).users?.[0]
  if (!account || !account.email) return refuse('ACCOUNT_UNAVAILABLE')
  if (account.disabled) return refuse('USER_DISABLED')
  if (account.localId !== uid) return refuse('LOOKUP_UID_MISMATCH')
  const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'))
  const now = Date.now() / 1000
  if (claims.sub !== uid) return refuse('TOKEN_UID_MISMATCH')
  if (claims.aud !== project || claims.iss !== 'https://securetoken.google.com/' + project)
    return refuse('TOKEN_PROJECT_MISMATCH')
  if (claims.firebase?.sign_in_provider !== 'password') return refuse('PROVIDER_MISMATCH')
  if (
    !Number.isInteger(claims.exp) ||
    claims.exp <= now ||
    !Number.isInteger(claims.auth_time) ||
    claims.auth_time < Number(account.validSince ?? 0) ||
    claims.auth_time > now + 60
  )
    return refuse('TOKEN_EXPIRED_OR_REVOKED')
  return { email: account.email as string, expiresAt: claims.exp * 1000 }
}
export async function session(req: Request) {
  const cookie = req.headers
    .get('cookie')
    ?.split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith(cookieName + '='))
  return cookie ? verify(cookie.slice(cookieName.length + 1)) : null
}
export async function login(email: string, password: string) {
  const response = await auth('signInWithPassword', { email, password, returnSecureToken: true })
  if (!response.ok) return rejected(response, 'sign-in')
  const data = await response.json()
  if (data.localId !== uid) return denied('ADMIN_UID_MISMATCH')
  if (data.mfaPendingCredential) return denied('MFA_REQUIRED')
  if (typeof data.idToken !== 'string' || !data.idToken) return denied('MISSING_ID_TOKEN')
  const admin = await verify(data.idToken, true)
  if (!admin) return null
  return sessionCookie(data.idToken, Math.min(3600, Math.floor((admin.expiresAt - Date.now()) / 1000)))
}
