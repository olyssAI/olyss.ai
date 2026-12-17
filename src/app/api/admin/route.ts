import { read, sameOrigin } from '@/guard'
import {
  adminReady,
  adminConfigIssues,
  AuthThrottled,
  login,
  session,
  sessionCookie,
} from '@/server/admin-auth'
import { readInbox, updateStatus } from '@/server/firestore'
import { statuses } from '@/inbox'

export const dynamic = 'force-dynamic'
function reply(status: number, body: object = {}, cookie?: string) {
  const headers = new Headers({ 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' })
  if (cookie) headers.set('Set-Cookie', cookie)
  return Response.json(body, { status, headers })
}
async function body(req: Request, quota: number) {
  const data = await read(req, 'application/json', 4096, quota)
  if (typeof data !== 'string') return data
  try {
    return JSON.parse(data) ?? {}
  } catch {
    return reply(400)
  }
}
export async function POST(req: Request) {
  const data = await body(req, 6)
  if (data instanceof Response) return reply(data.status)
  if (!adminReady) return reply(503)
  if (
    typeof data.email !== 'string' ||
    typeof data.password !== 'string' ||
    !data.password ||
    data.email.length > 254 ||
    data.password.length > 1024
  )
    return reply(400)
  try {
    const cookie = await login(data.email.trim(), data.password)
    return cookie ? reply(200, { ok: true }, cookie) : reply(401)
  } catch (error) {
    if (error instanceof AuthThrottled) return reply(429)
    return reply(502)
  }
}
export async function DELETE(req: Request) {
  return sameOrigin(req) ? reply(200, { ok: true }, sessionCookie()) : reply(403)
}
export async function GET(req: Request) {
  if (!adminReady) {
    console.warn('[admin-config] Missing or invalid settings', adminConfigIssues.join(', '))
    return reply(503, { code: adminConfigIssues.includes('SITE_ORIGIN') ? 'SITE_ORIGIN' : 'FIREBASE' })
  }
  if (req.headers.get('sec-fetch-site') === 'cross-site') return reply(403)
  try {
    const admin = await session(req)
    if (!admin) return reply(401, {}, sessionCookie())
    const cursor = new URL(req.url).searchParams.get('cursor') ?? ''
    if (cursor.length > 4096) return reply(400)
    return reply(200, { ...admin, ...(await readInbox(cursor)) })
  } catch {
    return reply(502)
  }
}
export async function PATCH(req: Request) {
  const data = await body(req, 60)
  if (data instanceof Response) return reply(data.status)
  if (!adminReady) return reply(503)
  try {
    if (!(await session(req))) return reply(401, {}, sessionCookie())
    const { id, status, version } = data
    if (
      typeof id !== 'string' ||
      !/^([0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12})$/i.test(id) ||
      typeof version !== 'string' ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{1,9})?Z$/.test(version) ||
      !statuses.includes(status) ||
      Object.keys(data).length !== 3
    )
      return reply(400)
    const updated = await updateStatus(id, status, version)
    return updated ? reply(200, updated) : reply(409)
  } catch {
    return reply(502)
  }
}
