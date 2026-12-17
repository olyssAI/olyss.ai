'use client'
import { useState, useRef, useEffect, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Scan, Check } from 'lucide-react'
import { contexts, type Context } from '@/model'
import { schema, type Errors } from '@/enquiry'
import { useSession, Modal } from '@/shell'
export default function Form({ initial }: { initial?: Context }) {
  const { context } = useSession()
  const [picked, pick] = useState<Context>(),
    [picker, show] = useState(false),
    [errors, report] = useState<Errors>({}),
    [state, set] = useState(''),
    [copy, display] = useState('')
  const key = picked || initial || context,
    request = useRef<AbortController | null>(null),
    id = useRef('')
  useEffect(() => () => request.current?.abort(), [])
  const busy = state === 'sending'
  function edit() {
    id.current = ''
    set('')
    display('')
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (request.current) return
    const form = e.currentTarget
    id.current ||= crypto.randomUUID()
    const result = schema.safeParse({
      ...Object.fromEntries(new FormData(form)),
      id: id.current,
      context: key,
    })
    if (!result.success) {
      const issues: Errors = {}
      for (const issue of result.error.issues) issues[issue.path[0] as keyof Errors] = issue.message
      report(issues)
      set('invalid')
      ;(form.elements.namedItem(Object.keys(issues)[0]) as HTMLElement)?.focus()
      return
    }
    report({})
    set('sending')
    const c = new AbortController()
    request.current = c
    const timer = setTimeout(() => c.abort(), 12500)
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: c.signal,
        body: JSON.stringify(result.data),
      })
      if (res.status === 503) {
        set('unavailable')
        return
      }
      if (!res.ok || !(await res.json()).accepted) throw Error()
      set('received')
    } catch {
      set('retry')
    } finally {
      request.current = null
      clearTimeout(timer)
    }
  }
  async function copyText(form: HTMLFormElement) {
    const { name, email, company, message } = Object.fromEntries(new FormData(form))
    const text = [name, email, company, contexts[key], message].filter(Boolean).join('\n')
    try {
      await navigator.clipboard.writeText(text)
      set('copied')
    } catch {
      display(text)
    }
  }
  const unavailable = ['unavailable', 'copied'].includes(state)
  return (
    <form className="enquiry" method="post" noValidate onSubmit={submit} onInput={edit}>
      {state === 'received' ? (
        <h2 role="status">Thanks. We’ve received your enquiry.</h2>
      ) : (
        <>
          <input className="trap" name="website" tabIndex={-1} aria-hidden="true" autoComplete="off" />
          {(['name', 'email', 'company'] as const).map((name, i) => (
            <label className="field" key={name}>
              {['Your name', 'Work email', 'Company (optional)'][i]}
              <input
                name={name}
                required={i !== 2}
                readOnly={busy}
                type={i === 1 ? 'email' : 'text'}
                autoComplete={i === 2 ? 'organization' : name}
                maxLength={[100, 254, 160][i]}
                aria-invalid={!!errors[name]}
                aria-describedby={name + '-error'}
              />
              <small id={name + '-error'}>{errors[name]}</small>
            </label>
          ))}
          <div>Starting point</div>
          <button type="button" className="context" disabled={busy} onClick={() => show(true)}>
            <Scan />
            {contexts[key]}
            <span>Change</span>
          </button>
          {picker && (
            <Modal title="Starting point" close={() => show(false)}>
              <div className="picker">
                {Object.entries(contexts).map(([id, text], index) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={key === id}
                    onClick={() => {
                      pick(id as Context)
                      edit()
                      show(false)
                    }}
                  >
                    <span className="mono" aria-hidden>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {text}
                    {key === id && <Check aria-hidden />}
                  </button>
                ))}
              </div>
            </Modal>
          )}
          <label className="field">
            {key === 'services'
              ? 'Describe your idea'
              : key === 'reach'
                ? 'What do you sell, and where?'
                : 'What would you like to improve?'}
            <textarea
              name="message"
              placeholder={
                key === 'services'
                  ? 'I want to build an AI product that…'
                  : key === 'reach'
                    ? 'Our store runs on Shopify and we want to understand…'
                    : key === 'cafe-pickup'
                      ? 'We want to know when an order is ready…'
                      : ''
              }
              required
              maxLength={3000}
              readOnly={busy}
              aria-invalid={!!errors.message}
              aria-describedby="message-error"
            />
            <small id="message-error">{errors.message}</small>
          </label>
          <button disabled={busy} data-olyss-part="send-enquiry" className="btn" type="submit">
            {busy ? 'Sending…' : state === 'retry' ? 'Retry' : 'Send enquiry'}
            <ArrowUpRight />
          </button>
          <p role="status">
            {busy
              ? 'Sending…'
              : state === 'invalid'
                ? 'Check the highlighted fields.'
                : state === 'retry'
                  ? 'We couldn’t send this yet. Your message is still here.'
                  : state === 'copied'
                    ? 'Enquiry copied.'
                    : unavailable
                      ? 'Sending is unavailable in this preview'
                      : ''}
          </p>
          {unavailable && (
            <button
              type="button"
              className="btn outline"
              onClick={(e) => copyText(e.currentTarget.form!)}
            >
              Copy enquiry
            </button>
          )}
          {copy && (
            <textarea
              aria-label="Copy this enquiry"
              readOnly
              onFocus={(e) => e.target.select()}
              value={copy}
            />
          )}
        </>
      )}
      <Link href="/privacy">Privacy</Link>
    </form>
  )
}
