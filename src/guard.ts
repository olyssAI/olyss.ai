import { createHmac, randomBytes } from 'node:crypto'
const secret = randomBytes(32)
const hits = new Map<string, number[]>()
export function reject(status: number) {
  return Response.json({ ok: false }, { status })
}
export function sameOrigin(req: Request) {
  const host = req.headers.get('host')
  const site = process.env.SITE_ORIGIN
  const origin = site
    ? new URL(site).origin
    : host && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
      ? new URL(req.url).protocol + '//' + host
      : null
  return !!origin && req.headers.get('origin') === origin
}
export async function read(req: Request, type: string, max: number, quota: number) {
  if (!sameOrigin(req) || !req.body) return reject(403)
  if (req.headers.get('content-type')?.split(';')[0] !== type) return reject(415)
  if (Number(req.headers.get('content-length')) > max) return reject(413)
  const now = Date.now()
  const key = createHmac('sha256', secret)
    .update(
      new URL(req.url).pathname +
        ':' +
        req.method +
        ':' +
        type +
        (req.headers.get('x-real-ip') || 'local'),
    )
    .digest('hex')
  for (const [k, times] of hits) if (times.at(-1)! < now - 60000) hits.delete(k)
  const times = (hits.get(key) || []).filter((t) => t >= now - 60000)
  if (times.length >= quota || hits.size > 10000) return reject(429)
  hits.set(key, [...times, now])
  const reader = req.body.getReader()
  let body = Buffer.alloc(0)
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (value.byteLength + body.byteLength > max) {
        await reader.cancel()
        return reject(413)
      }
      body = Buffer.concat([body, value])
    }
    return body.toString('utf8')
  } catch {
    return reject(400)
  }
}
