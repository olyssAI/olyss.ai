import { after } from 'next/server'
import { siteOrigin } from '@/server/site-origin'
import { saveEnquiry, storageReady, storageRequested } from '@/server/firestore'
import { read, reject } from '@/guard'
import { schema, type Enquiry } from '@/enquiry'
import { contexts } from '@/model'
import { createHmac } from 'node:crypto'

const pending = new Set<string>()
// Both enquiry forms share this destination. Visitors cannot supply a recipient.
const recipient = 'olysstech@gmail.com'

async function sendEmail(data: Enquiry, from: string, token: string) {
  const { id, name, company, email, context, message } = data
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token,
      'Idempotency-Key': 'olyss-enquiry/' + id,
    },
    body: JSON.stringify({
      from,
      to: [recipient],
      subject: 'Olyss enquiry — ' + contexts[context],
      text: [
        'Starting point: ' + contexts[context],
        'Name: ' + name,
        'Contact email: ' + email,
        'Company: ' + (company || 'Not provided'),
        'Submission ID: ' + id,
        '',
        message,
      ].join('\n'),
    }),
  })
  if (!response.ok) return reject(502)
  const receipt = await response.json()
  if (typeof receipt?.id !== 'string' || !receipt.id.trim()) return reject(502)
  return Response.json({ accepted: true })
}

export async function POST(req: Request) {
  const body = await read(req, 'application/json', 24576, 12)
  if (typeof body !== 'string') return body
  let input: unknown
  try {
    input = JSON.parse(body)
  } catch {
    return reject(400)
  }
  if (input && typeof input === 'object' && 'context' in input && input.context === 'counter')
    input.context = 'vision'
  const result = schema.safeParse(input)
  if (!result.success) return reject(422)
  if (!siteOrigin || (storageRequested && !storageReady)) return reject(503)
  const { id, name, email, company, context, message } = result.data
  if (pending.has(id)) return reject(409)
  pending.add(id)
  try {
    if (!storageRequested) return await notify(result.data)
    const saved = await saveEnquiry({ id, name, email, company, context, message })
    if (saved === 'conflict') return reject(409)
    if (saved === 'created' && (process.env.ENQUIRY_FROM_EMAIL || process.env.ENQUIRY_WEBHOOK_URL)) {
      after(async () => {
        const sent = await notify(result.data).catch(() => null)
        if (!sent?.ok) console.warn('Enquiry saved. Notification failed.')
      })
    }
    return Response.json({ accepted: true })
  } catch {
    return reject(502)
  } finally {
    pending.delete(id)
  }
}

async function notify(data: Enquiry) {
  const {
    ENQUIRY_WEBHOOK_URL: url,
    ENQUIRY_WEBHOOK_SECRET: key,
    ENQUIRY_FROM_EMAIL: from,
    RESEND_API_KEY: token,
  } = process.env
  const { id, name, email, company, context, message } = data
  // Use one transport per submission. Never retry an ambiguous failure via a second provider.
  if (from) {
    if (!token || !/^[^\s@<>;,]+@[^\s@<>;,]+\.[^\s@<>;,]+$/.test(from)) return reject(503)
    return await sendEmail(data, from, token)
  }
  if (!url?.startsWith('https://') || !key) return reject(503)
  const payload = JSON.stringify({ id, name, email, company, context, message })
  // The receiving adapter must durably deduplicate the Idempotency-Key before accepting.
  const response = await fetch(url, {
    method: 'POST',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': id,
      'X-Olyss-Signature': createHmac('sha256', key).update(payload).digest('hex'),
    },
    body: payload,
  })
  if (!response.ok) return reject(502)
  return Response.json({ accepted: true })
}
