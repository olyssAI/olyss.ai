'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Mic, Volume2, VolumeX } from 'lucide-react'
import { type Clock, Modal, Range, PlayIcon, useSession } from './shell'

import { calls } from './calls'
import { Panel, entries, type Selection } from './panel'
import { useClock } from './shell'
type Sample = (typeof calls)[number]
export function VoiceDemo({ index, select, live, slot }: Selection & { live: boolean; slot: string }) {
  const clock = useClock(16, 8, true),
    [call, setCall] = useState(false),
    [response, setResponse] = useState('')
  const scene = calls[index],
    handover = response.startsWith('Ask')
  const events = [
    [index === 4 ? 'Outbound call' : 'Incoming call', scene.channel],
    ['Intent understood', scene.intent],
    ['Record retrieved', 'Authorized CRM'],
    ['Availability checked', scene.available],
    [scene.result, scene.system],
    ['CRM updated', 'Sample conversation'],
    [scene.draft, 'Pending approval'],
  ]
  const rows = entries(events, '10:15', 2).filter((_, i) => clock.t >= [0, 2, 4, 7, 10, 13, 16][i])
  if (response)
    rows.push([
      '10:15:17',
      handover ? 'Human handover' : index === 0 ? 'Appointment confirmed' : 'Choice recorded',
      response + ' · Demo',
    ])
  return (
    <Panel
      id="voice"
      clock={clock}
      select={select}
      rows={rows}
      action="Play sample"
      extra={
        <button
          className="btn"
          onClick={() => {
            clock.run(false)
            setCall(true)
          }}
        >
          <Mic />
          Start voice demo
        </button>
      }
      onRun={() => {
        setResponse('')
        if (clock.playing || (clock.started && clock.t < 16)) clock.toggle()
        else clock.replay()
      }}
      footer={
        <div className="moreDemos">
          <span>Voice-enabled business assistants</span>
          <Link href="/products/reception">Reception, sales & support ↗</Link>
        </div>
      }
    >
      <Voice
        clock={clock}
        live={live}
        call={call}
        close={() => setCall(false)}
        slot={slot}
        scene={scene}
        onResponse={setResponse}
      />
    </Panel>
  )
}
const starts = [0, 4, 9, 12]
function Wave({ time, moving, seed }: { time: number; moving: boolean; seed: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvas.current?.getContext('2d')
    if (!c || !moving) return
    c.clearRect(0, 0, 1440, 350)
    const phase = time * (3 + seed * 0.18) + seed,
      scale = 0.55 + 0.45 * Math.abs(Math.sin(phase * 2))
    for (let j = 0; j < 96; j++) {
      const f = j / 96
      c.beginPath()
      c.lineWidth = 1.3
      c.strokeStyle = 'rgba(22,75,255,' + (0.1 + 0.55 * Math.sin(f * Math.PI) ** 2) + ')'
      for (let x = 0; x <= 1440; x += 3) {
        const a = x / 1440,
          e = Math.sin(Math.PI * a) ** 0.66
        const y =
          e *
          (Math.sin(a * 23 + phase + f * 5) * (0.3 + f * 0.55) +
            Math.cos(a * 14 - phase + f * 3) * 0.41 +
            Math.sin(a * 37 + phase * 1.5) * 0.17)
        c.lineTo(x, 182 + scale * 121 * y)
      }
      c.stroke()
    }
  }, [time, moving])
  return (
    <div className="wave dots" aria-hidden>
      {moving ? <canvas width={1440} height={350} ref={canvas} /> : <img src="/media/wave.webp" alt="" />}
    </div>
  )
}
function Responses({
  slot = '',
  scene,
  onResponse,
}: {
  slot?: string
  scene: Sample
  onResponse?: (v: string) => void
}) {
  const [response, set] = useState(slot)
  return (
    <>
      <div className="responses">
        {[...scene.choices, 'Ask for a callback'].map((s) => (
          <button
            key={s}
            aria-pressed={response === s}
            onClick={() => {
              set(s)
              onResponse?.(s)
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {response && (
        <p role="status">
          {response.startsWith('Ask')
            ? 'A staff member could call you back. No request was sent.'
            : scene === calls[0]
              ? 'Friday at ' + response + '. Confirmed in the demo. No booking was made.'
              : scene.system + ' · ' + response + ' selected. CRM updated in the simulation only.'}
        </p>
      )}
    </>
  )
}
function Call({
  enabled,
  close,
  sample,
  scene,
  onResponse,
}: {
  scene: Sample
  onResponse?: (v: string) => void
  enabled: boolean
  close: () => void
  sample: () => void
}) {
  const [state, set] = useState(''),
    [muted, mute] = useState(false),
    [seconds, remaining] = useState(90)
  const pending = useRef<AbortController | null>(null),
    stream = useRef<MediaStream | null>(null)
  function end() {
    pending.current?.abort()
    pending.current = null
  }
  useEffect(() => () => end(), [])
  async function connect() {
    if (pending.current) return
    const ctrl = new AbortController(),
      signal = ctrl.signal
    pending.current = ctrl
    set('Connecting…')
    remaining(90)
    mute(false)
    const failed = () => {
      if (!signal.aborted) {
        end()
        set('Unable to connect. Check your microphone permission or try the sample.')
      }
    }
    const timeout = setTimeout(failed, 18000)
    signal.addEventListener('abort', () => clearTimeout(timeout))
    try {
      const audio = await navigator.mediaDevices.getUserMedia({ audio: true })
      const stop = () => audio.getTracks().forEach((t) => t.stop())
      if (signal.aborted) {
        stop()
        return
      }
      stream.current = audio
      signal.addEventListener('abort', stop)
      const pc = new RTCPeerConnection(),
        speaker = new Audio()
      signal.addEventListener('abort', () => {
        pc.close()
        speaker.pause()
        speaker.srcObject = null
      })
      pc.ontrack = (e) => {
        if (!signal.aborted) {
          speaker.srcObject = e.streams[0]
          speaker.play().catch(failed)
        }
      }
      pc.onconnectionstatechange = () => {
        if (signal.aborted) return
        if (['failed', 'disconnected', 'closed'].includes(pc.connectionState)) failed()
        if (pc.connectionState === 'connected') {
          clearTimeout(timeout)
          set('Listening')
        }
      }
      pc.addTrack(audio.getAudioTracks()[0], audio)
      const channel = pc.createDataChannel('oai-events')
      channel.onmessage = (e) => {
        if (signal.aborted) return
        const { type } = JSON.parse(e.data)
        if (type === 'error') failed()
        if (type === 'output_audio_buffer.started') set('Responding')
        if (type === 'output_audio_buffer.stopped') set('Listening')
      }
      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)
      const res = await fetch('/api/voice/session?scenario=' + scene.id, {
        method: 'POST',
        headers: { 'Content-Type': 'application/sdp' },
        body: offer.sdp,
        signal,
      })
      if (!res.ok) throw Error()
      await pc.setRemoteDescription({ type: 'answer', sdp: await res.text() })
      const until = Date.now() + 90000
      const interval = setInterval(() => {
        const n = Math.ceil((until - Date.now()) / 1000)
        remaining(n)
        if (n <= 0) {
          end()
          set('Call ended. The 90 second demo is over.')
        }
      }, 500)
      signal.addEventListener('abort', () => clearInterval(interval))
    } catch {
      failed()
    }
  }
  const supported =
    enabled &&
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    !!navigator.mediaDevices?.getUserMedia &&
    !!window.RTCPeerConnection
  return (
    <Modal title="Voice demo" close={close}>
      <p>{scene.name} · Fictional conversation. No real actions will be taken.</p>
      {supported ? (
        <p>
          Continuing shares microphone audio with OpenAI for up to 90 seconds. Please avoid personal
          details.
        </p>
      ) : (
        <p>Live voice is unavailable here. Try the sample or choose a response.</p>
      )}
      <p role="status">
        {state} {seconds <= 15 && pending.current ? seconds + ' seconds left' : ''}
      </p>
      {pending.current ? (
        <div className="responses">
          <button
            onClick={() => {
              stream.current?.getTracks().forEach((t) => (t.enabled = muted))
              mute(!muted)
            }}
          >
            {muted ? 'Unmute' : 'Mute'}
          </button>
          <button
            onClick={() => {
              end()
              close()
            }}
          >
            End call
          </button>
        </div>
      ) : (
        <>
          {supported && (
            <button className="btn" onClick={connect}>
              {state ? 'Reconnect' : 'Continue with microphone'}
            </button>
          )}{' '}
          <button className="btn outline" onClick={sample}>
            Play sample
          </button>
          <Responses scene={scene} onResponse={onResponse} />
        </>
      )}
    </Modal>
  )
}
export default function Voice({
  clock,
  live,
  slot,
  call,
  close,
  scene = calls[0],
  onResponse,
}: {
  scene?: Sample
  onResponse?: (v: string) => void
  clock: Clock
  live: boolean
  slot: string
  call: boolean
  close: () => void
}) {
  const { script } = scene,
    lang = scene.id === 'hotel' ? 'es' : 'en'
  const { t, playing, seek, toggle } = clock,
    { reduced } = useSession()
  const [voices, list] = useState<SpeechSynthesisVoice[]>([]),
    [volume, setVolume] = useState(0.9),
    [broken, fail] = useState(false),
    [version, jump] = useState(0)
  const line = t < 4 ? 0 : t < 9 ? 1 : t < 12 ? 2 : 3,
    first = line < 2 ? 0 : 2,
    available = !!voices.length && !broken
  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const update = () =>
      list(speechSynthesis.getVoices().filter((v) => v.localService && v.lang.startsWith(lang)))
    update()
    speechSynthesis.addEventListener('voiceschanged', update)
    return () => speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])
  useEffect(() => {
    if (!playing || !available || !volume || call) return
    const text = script[line],
      words = text.split(' ')
    const fraction = (t - starts[line]) / ((starts[line + 1] || 16) - starts[line])
    const utterance = new SpeechSynthesisUtterance(
      words.slice(Math.floor(words.length * fraction)).join(' '),
    )
    utterance.voice = voices[line % 2] || voices[0]
    utterance.volume = volume
    utterance.rate = 0.97
    utterance.onerror = () => fail(true)
    speechSynthesis.speak(utterance)
    return () => {
      utterance.onerror = null
      speechSynthesis.cancel()
    }
  }, [line, voices, playing, available, call, volume, version])
  const fmt = (v: number) => '00:' + String(Math.floor(v)).padStart(2, '0')
  return (
    <div className="audio">
      <Wave seed={calls.indexOf(scene)} moving={!reduced && playing} time={t} />
      <div className="mono">SAMPLE CALL　 /　 {scene.channel.toUpperCase()}</div>
      <div className="transport">
        <button
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => {
            onResponse?.('')
            toggle()
          }}
        >
          <PlayIcon playing={playing} />
        </button>
        <Range
          label="Sample time"
          max={16}
          value={t}
          onChange={(n) => {
            onResponse?.('')
            seek(n)
            jump((v) => v + 1)
          }}
        />
        <span className="mono">{fmt(t)} / 00:16</span>
        <button
          disabled={!available}
          aria-label={volume ? 'Mute' : 'Unmute'}
          onClick={() => setVolume(volume ? 0 : 0.9)}
        >
          {volume ? <Volume2 /> : <VolumeX />}
        </button>
        {available && (
          <div className="volume">
            <Range label="Volume" max={1} value={volume} onChange={setVolume} />
          </div>
        )}
      </div>
      <div className="transcript">
        {script.slice(first, first + 2).map((text, j) => (
          <div key={text} lang={lang} className={playing && first + j === line ? 'blue' : ''}>
            <span className="mono">{j ? 'Olyss' : 'Caller'}</span>
            {text}
          </div>
        ))}
        <p>
          <b className="blue">
            {scene.system}　/　
            {t < 7 ? scene.intent : t < 10 ? scene.available : t < 16 ? scene.result : scene.draft}
          </b>{' '}
          · Microphone off during sample playback.
          {!available && ' Transcript only. Local speech unavailable.'}
        </p>
      </div>
      {(t === 16 || slot) && (
        <>
          <Responses slot={slot} scene={scene} onResponse={onResponse} />
          <div className="responses">
            <button
              onClick={() => {
                onResponse?.('')
                clock.replay()
              }}
            >
              Replay
            </button>
            <Link href="/products/reception">Open Reception ↗</Link>
          </div>
        </>
      )}
      {call && (
        <Call
          scene={scene}
          onResponse={onResponse}
          close={close}
          enabled={live}
          sample={() => {
            close()
            onResponse?.('')
            clock.replay()
          }}
        />
      )}
    </div>
  )
}
