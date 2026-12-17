import { sign } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { schema } from '@/enquiry'
import { statuses, type EnquiryRecord, type Status, type Submission } from '@/inbox'

const collection = 'olyssEnquiries'
const oauth = 'https://oauth2.googleapis.com/token'
const project = process.env.FIREBASE_PROJECT_ID?.trim()
export const storageRequested = !!(
  project ||
  process.env.GOOGLE_APPLICATION_CREDENTIALS ||
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON ||
  process.env.FIREBASE_ADMIN_UID ||
  process.env.FIREBASE_WEB_API_KEY
)
const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim()
const credentialsJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim()
export const storageConfigIssues = [
  (!project || !/^[a-z0-9-]+$/.test(project)) && 'FIREBASE_PROJECT_ID',
  !credentialsJson && !credentialsPath && 'FIREBASE_SERVICE_ACCOUNT_JSON',
].filter(Boolean)
export const storageReady = storageConfigIssues.length === 0
const base =
  'https://firestore.googleapis.com/v1/projects/' +
  project +
  '/databases/(default)/documents/' +
  collection
const encode = (data: object) => Buffer.from(JSON.stringify(data)).toString('base64url')
let cached: { token: string; until: number } | undefined
async function serviceToken() {
  if (cached && cached.until > Date.now()) return cached.token
  const source = credentialsJson || (await readFile(credentialsPath!, 'utf8'))
  const key = JSON.parse(source.trim())
  if (
    key.type !== 'service_account' ||
    key.project_id !== project ||
    !key.client_email ||
    !key.private_key
  )
    throw Error('Invalid Firebase service account')
  const now = Math.floor(Date.now() / 1000)
  const claims = {
    iss: key.client_email,
    aud: oauth,
    scope: 'https://www.googleapis.com/auth/datastore',
    iat: now,
    exp: now + 3600,
  }
  const jwt = encode({ alg: 'RS256', typ: 'JWT', kid: key.private_key_id }) + '.' + encode(claims)
  const signature = sign('RSA-SHA256', Buffer.from(jwt), key.private_key).toString('base64url')
  const response = await fetch(oauth, {
    method: 'POST',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(4000),
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt + '.' + signature,
    }),
  })
  if (!response.ok) throw Error('Firebase authorization failed')
  const { access_token, expires_in } = await response.json()
  if (typeof access_token !== 'string' || !access_token) throw Error('Missing access token')
  cached = { token: access_token, until: Date.now() + (Number(expires_in) - 90) * 1000 }
  return cached.token
}

async function firestore(suffix: string, method = 'GET', fields?: Record<string, object>) {
  if (!storageReady) throw Error('Firebase storage unavailable')
  const token = await serviceToken()
  const response = await fetch(base + suffix, {
    method,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(5500),
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: fields ? JSON.stringify({ fields }) : undefined,
  })
  if (response.status === 401) cached = undefined
  return response
}
type Document = {
  name: string
  createTime: string
  updateTime: string
  fields: Record<string, { stringValue?: string; timestampValue?: string }>
}
function unpack(doc: Document): EnquiryRecord {
  const field = (key: string) => doc.fields[key]?.stringValue
  const parsed = schema.safeParse({
    id: doc.name.split('/').pop(),
    name: field('name'),
    email: field('email'),
    company: field('company'),
    message: field('message'),
    context: field('context'),
  })
  const status = field('status') as Status
  if (!parsed.success || !statuses.includes(status) || !doc.updateTime || !doc.createTime)
    throw Error('Invalid enquiry document')
  const { id, name, email, company, message, context } = parsed.data
  return {
    id,
    name,
    email,
    company,
    message,
    context,
    status,
    createdAt: doc.createTime,
    version: doc.updateTime,
  }
}
export async function saveEnquiry(data: Submission) {
  const { id, ...content } = data
  const fields = Object.fromEntries(
    Object.entries({ ...content, status: 'New' }).map(([k, stringValue]) => [k, { stringValue }]),
  )
  const response = await firestore('?documentId=' + encodeURIComponent(id), 'POST', {
    ...fields,
    submittedAt: { timestampValue: new Date().toISOString() },
  })
  if (response.ok) return 'created'
  if (response.status !== 409) throw Error('Could not save enquiry')
  // A retry of the original submission must never overwrite a later status change.
  const stored = await firestore('/' + encodeURIComponent(id))
  if (!stored.ok) throw Error('Could not verify existing enquiry')
  const record = unpack(await stored.json())
  return (Object.keys(content) as (keyof typeof content)[]).every((key) => content[key] === record[key])
    ? 'duplicate'
    : 'conflict'
}
export async function readInbox(cursor: string) {
  const query = new URLSearchParams({ orderBy: 'submittedAt desc', pageSize: '25' })
  if (cursor) query.set('pageToken', cursor)
  const response = await firestore('?' + query)
  if (!response.ok) throw Error('Could not read inbox')
  const data = await response.json()
  return {
    entries: (data.documents ?? []).map(unpack) as EnquiryRecord[],
    next: data.nextPageToken || '',
  }
}
export async function updateStatus(id: string, status: Status, version: string) {
  const query = new URLSearchParams({
    'updateMask.fieldPaths': 'status',
    'currentDocument.updateTime': version,
  })
  const response = await firestore('/' + encodeURIComponent(id) + '?' + query, 'PATCH', {
    status: { stringValue: status },
  })
  if ([404, 409, 412].includes(response.status)) return null
  if (!response.ok) throw Error('Could not update status')
  return unpack(await response.json())
}
