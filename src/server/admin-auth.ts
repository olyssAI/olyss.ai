import { storageReady } from './firestore'
const apiKey = process.env.FIREBASE_WEB_API_KEY
const uid = process.env.FIREBASE_ADMIN_UID
const project = process.env.FIREBASE_PROJECT_ID
export const adminReady = !!(storageReady && apiKey && uid && process.env.SITE_ORIGIN)
const secure = process.env.SITE_ORIGIN?.startsWith('https://') || process.env.NODE_ENV === 'production'
const cookieName = secure ? '__Host-olyss-admin' : 'olyss-admin'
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
// Only Firebase can authenticate this token. Local claims are additional constraints after lookup.
async function verify(token: string) {
  if (
    !adminReady ||
    !token ||
    token.length > 8192 ||
    !/^[-_a-zA-Z0-9]+\.[-_a-zA-Z0-9]+\.[-_a-zA-Z0-9]+$/.test(token)
  )
    return null
  const response = await auth('lookup', { idToken: token })
  if (response.status === 400 || response.status === 401) return null
  if (!response.ok) throw Error('Firebase Auth unavailable')
  const account = (await response.json()).users?.[0]
  if (!account || account.disabled || account.localId !== uid || !account.email) return null
  const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'))
  const now = Date.now() / 1000
  if (
    claims.sub !== uid ||
    claims.aud !== project ||
    claims.iss !== 'https://securetoken.google.com/' + project ||
    claims.firebase?.sign_in_provider !== 'password' ||
    !Number.isInteger(claims.exp) ||
    claims.exp <= now ||
    !Number.isInteger(claims.auth_time) ||
    claims.auth_time < Number(account.validSince ?? 0) ||
    claims.auth_time > now + 60
  )
    return null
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
  if (response.status === 400 || response.status === 401) return null
  if (!response.ok) throw Error('Firebase Auth unavailable')
  const data = await response.json()
  if (data.localId !== uid || !data.idToken) return null
  const admin = await verify(data.idToken)
  if (!admin) return null
  return sessionCookie(data.idToken, Math.min(3600, Math.floor((admin.expiresAt - Date.now()) / 1000)))
}
