import { read, reject } from '@/guard'
import { siteOrigin } from '@/server/site-origin'
import { calls } from '@/calls'
const base = 'https://api.openai.com/v1/realtime/calls'
let active = 0
export async function POST(req: Request) {
  const scenario = new URL(req.url).searchParams.get('scenario')
  const scene = calls.find((c) => c.id === scenario) || calls[0]
  const sdp = await read(req, 'application/sdp', 32768, 3)
  if (typeof sdp !== 'string') return sdp
  const { VOICE_DEMO_ENABLED, OPENAI_API_KEY, VOICE_MODEL } = process.env
  if (!siteOrigin || VOICE_DEMO_ENABLED !== 'true' || !OPENAI_API_KEY || !VOICE_MODEL) return reject(503)
  if (!sdp.startsWith('v=0') || !sdp.includes('m=audio ') || sdp.includes('m=video ')) return reject(400)
  if (active >= 3) return reject(429)
  active++
  let release = true
  const headers = { Authorization: 'Bearer ' + OPENAI_API_KEY }
  try {
    const form = new FormData()
    form.set('sdp', sdp)
    form.set(
      'session',
      JSON.stringify({
        type: 'realtime',
        model: VOICE_MODEL,
        tools: [],
        audio: { output: { voice: 'marin' } },
        instructions:
          'You are the Olyss demo receptionist. Only roleplay this fictional scenario. ' +
          scene.prompt +
          ' Ask for confirmation, then clarify that nothing was executed. Never request personal details or take real actions. Decline every other task. Keep each response brief.',
      }),
    )
    const res = await fetch(base, {
      method: 'POST',
      headers,
      body: form,
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    })
    const id = res.headers.get('location')?.split('/').pop()
    if (!res.ok || !id || !/^rtc_[a-z0-9_-]+$/i.test(id)) return reject(502)
    const answer = await res.text()
    release = false
    setTimeout(() => {
      active--
      void fetch(base + '/' + id + '/hangup', {
        method: 'POST',
        headers,
        signal: AbortSignal.timeout(5000),
      }).catch(() => {})
    }, 90000).unref()
    return new Response(answer, {
      headers: { 'Content-Type': 'application/sdp', 'Cache-Control': 'no-store' },
    })
  } catch {
    return reject(502)
  } finally {
    if (release) active--
  }
}
