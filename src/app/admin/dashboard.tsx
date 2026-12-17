'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, LockKeyhole, LogOut, RefreshCw } from 'lucide-react'
import { Brand } from '@/shell'
import { contexts } from '@/model'
import { statuses, type InboxPage, type EnquiryRecord, type Status } from '@/inbox'

const stamp = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})
async function request(method: string, signal: AbortSignal, body?: object, cursor = '') {
  return fetch('/api/admin' + (cursor ? '?cursor=' + encodeURIComponent(cursor) : ''), {
    method,
    signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
    cache: 'no-store',
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: JSON.stringify(body),
  })
}

export default function Dashboard({ signedOut }: { signedOut: boolean }) {
  const [page, setPage] = useState<InboxPage | null>(null)
  const [history, setHistory] = useState([''])
  const [selected, setSelected] = useState('')
  const [busy, setBusy] = useState(!signedOut)
  const [mode, setMode] = useState<'login' | 'offline' | 'retry'>('login')
  const [notice, setNotice] = useState('')
  const channel = useRef<BroadcastChannel | null>(null)
  const active = useRef<AbortController | null>(null)
  const detail = useRef<HTMLHeadingElement>(null)
  const current = page?.entries.find((entry) => entry.id === selected) ?? page?.entries[0]

  function clear(message = '') {
    active.current?.abort()
    setPage(null)
    setSelected('')
    setHistory([''])
    setMode('login')
    setNotice(message)
    setBusy(false)
  }
  async function run(action: 'login' | 'load' | 'update' | 'logout', data?: object, cursors = history) {
    active.current?.abort()
    const controller = new AbortController()
    const signal = controller.signal
    active.current = controller
    setBusy(true)
    setNotice('')
    try {
      if (action === 'logout') {
        setPage(null)
        const res = await request('DELETE', signal)
        if (!res.ok) throw Error()
        if (!signal.aborted) {
          channel.current?.postMessage('signed-out')
          clear('Signed out.')
        }
        return
      }
      let response =
        action === 'load'
          ? await request('GET', signal, undefined, cursors.at(-1))
          : await request(action === 'login' ? 'POST' : 'PATCH', signal, data)
      if (signal.aborted) return
      if (action === 'login' && response.status === 401) {
        setNotice('Sign-in failed. Use the email and password for the authorized Firebase account.')
        return
      }
      if (action === 'login' && response.status === 502) {
        setNotice('Firebase sign-in is unavailable. Check the server logs for the authentication error.')
        return
      }
      const stale = action === 'update' && response.status === 409
      if ((action === 'login' && response.ok) || stale)
        response = await request('GET', signal, undefined, cursors.at(-1))
      if (signal.aborted) return
      if (response.status === 401) {
        clear(action === 'load' && !page ? '' : 'Your session ended. Please sign in again.')
        return
      }
      if (response.status === 503) {
        const error = await response.json().catch(() => null)
        if (signal.aborted) return
        clear(
          error?.code === 'SITE_ORIGIN'
            ? 'The site address is missing or invalid. Check SITE_ORIGIN in the hosting settings.'
            : 'Firebase settings are missing or invalid. Check the server logs for [admin-config].',
        )
        setMode('offline')
        return
      }
      if (response.status === 429) {
        setNotice('Too many attempts. Try again in a minute.')
        return
      }
      if (!response.ok) throw Error()
      const result = await response.json()
      if (signal.aborted) return
      if (action === 'update' && !stale) {
        const updated = result as EnquiryRecord
        setPage(
          (old) =>
            old && {
              ...old,
              entries: old.entries.map((item) => (item.id === updated.id ? updated : item)),
            },
        )
        setNotice('Status saved.')
      } else {
        if (!result.entries.some((entry: EnquiryRecord) => entry.id === selected)) setSelected('')
        setPage(result)
        setHistory(cursors)
        setMode('login')
        if (stale) setNotice('This enquiry changed elsewhere. The latest version is shown.')
      }
    } catch {
      if (signal.aborted) return
      if (action === 'logout') {
        clear('Could not confirm sign-out. Retry before leaving this device.')
        setMode('retry')
        return
      }
      if (!page) setMode('retry')
      setNotice(
        action === 'update'
          ? 'Could not confirm the change. Refresh to check the status.'
          : 'Unable to reach the inbox. Please try again.',
      )
    } finally {
      if (!signal.aborted) setBusy(false)
    }
  }
  useEffect(() => {
    // Only a session lookup can restore access. A fresh visit has no cookie to verify.
    if (!signedOut) void run('load')
    function restore(event: PageTransitionEvent) {
      if (event.persisted) {
        clear()
        void run('load', undefined, [''])
      }
    }
    if (typeof BroadcastChannel !== 'undefined') {
      const updates = new BroadcastChannel('olyss-admin')
      updates.onmessage = (event) => {
        if (event.data === 'signed-out') clear('Signed out.')
      }
      channel.current = updates
    }
    window.addEventListener('pageshow', restore)
    window.addEventListener('pagehide', hide)
    function hide() {
      clear()
    }
    return () => {
      active.current?.abort()
      channel.current?.close()
      channel.current = null
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('pagehide', hide)
    }
  }, [signedOut])
  const expiry = page?.expiresAt
  useEffect(() => {
    if (!expiry) return
    const timer = setTimeout(
      () => clear('Your session ended. Please sign in again.'),
      Math.max(0, expiry - Date.now()),
    )
    return () => clearTimeout(timer)
  }, [expiry])

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const password = event.currentTarget.elements.namedItem('password')
    if (password instanceof HTMLInputElement) password.value = ''
    void run('login', { email: fields.get('email'), password: fields.get('password') })
  }
  function update(status: Status) {
    if (current) void run('update', { id: current.id, version: current.version, status })
  }
  function open(id: string) {
    setSelected(id)
    setNotice('')
    requestAnimationFrame(() => detail.current?.focus())
  }
  return (
    <div className="admin">
      <div className="admin-top">
        <Brand />
        {page || mode === 'retry' ? (
          <>
            <span>{page?.email}</span>
            <button disabled={busy} onClick={() => void run('logout')}>
              <LogOut /> Sign out
            </button>
          </>
        ) : (
          <span className="mono">
            <LockKeyhole /> ADMIN
          </span>
        )}
      </div>
      {!page ? (
        <div className="admin-gate dots">
          <form className="admin-login" method="post" action="/api/admin" onSubmit={login}>
            <div className="mono blue">OLYSS / ADMIN</div>
            <h1>
              Enquiry inbox<span className="blue">.</span>
            </h1>
            <p>Sign in to review and manage enquiries.</p>
            <label>
              Email
              <input
                name="email"
                required
                type="email"
                autoComplete="username"
                maxLength={254}
                disabled={busy || mode !== 'login'}
              />
            </label>
            <label>
              Password
              <input
                name="password"
                required
                type="password"
                autoComplete="current-password"
                disabled={busy || mode !== 'login'}
              />
            </label>
            <div role="status">{notice}</div>
            {mode === 'login' ? (
              <button className="btn" disabled={busy}>
                {busy ? 'Connecting…' : 'Sign in'}
                <ArrowRight />
              </button>
            ) : (
              <button className="btn" type="button" disabled={busy} onClick={() => void run('load')}>
                Retry connection
                <RefreshCw />
              </button>
            )}
          </form>
        </div>
      ) : (
        <div className="admin-work">
          <div className="admin-line">
            <h1>
              Enquiries<span className="blue">.</span>
            </h1>
            <button
              className="btn outline"
              disabled={busy}
              onClick={() => void run('load', undefined, [''])}
            >
              <RefreshCw /> Refresh
            </button>
          </div>
          <div className="admin-grid" data-open={!!selected}>
            <div className="admin-list">
              <div className="admin-line mono">
                <span>INBOX / {history.length}</span>
                <div>
                  <button
                    aria-label="Previous page"
                    disabled={busy || history.length === 1}
                    onClick={() => void run('load', undefined, history.slice(0, -1))}
                  >
                    <ArrowLeft />
                  </button>
                  <button
                    aria-label="Next page"
                    disabled={busy || !page.next}
                    onClick={() => void run('load', undefined, [...history, page.next])}
                  >
                    <ArrowRight />
                  </button>
                </div>
              </div>
              <div className="admin-rows">
                {page.entries.map((item) => (
                  <button
                    key={item.id}
                    aria-current={item.id === current?.id}
                    disabled={busy}
                    onClick={() => open(item.id)}
                  >
                    <span className="admin-line">
                      <strong>{item.name}</strong>
                      <span className="admin-badge" data-status={item.status}>
                        {item.status}
                      </span>
                    </span>
                    <span>{contexts[item.context]}</span>
                    <time dateTime={item.createdAt}>{stamp.format(new Date(item.createdAt))}</time>
                  </button>
                ))}
                {!current && <p>No enquiries on this page.</p>}
              </div>
            </div>
            <div className="admin-detail">
              <button
                className="admin-back"
                onClick={() => {
                  setSelected('')
                  setNotice('')
                }}
              >
                <ArrowLeft /> Inbox
              </button>
              {current ? (
                <>
                  <div className="mono blue">{contexts[current.context]}</div>
                  <h2 ref={detail} tabIndex={-1}>
                    {current.name}
                  </h2>
                  {current.company && <p>{current.company}</p>}
                  <Email key={current.id} email={current.email} />
                  <time dateTime={current.createdAt}>{stamp.format(new Date(current.createdAt))}</time>
                  <div className="admin-message">{current.message}</div>
                  <div className="mono">STATUS</div>
                  <div className="admin-status">
                    {statuses.map((status) => (
                      <button
                        key={status}
                        aria-pressed={status === current.status}
                        disabled={busy}
                        onClick={() => {
                          if (status !== current.status) update(status)
                        }}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p>New submissions from the website will appear here.</p>
              )}
            </div>
          </div>
          <div role="status">{busy ? 'Updating inbox…' : notice}</div>
        </div>
      )}
    </div>
  )
}
function Email({ email }: { email: string }) {
  const [label, setLabel] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setLabel('Copied')
    } catch {
      setLabel('Select the email address to copy it manually.')
    }
  }
  return (
    <div className="admin-email">
      <span>{email}</span>
      <button aria-label="Copy email" onClick={copy}>
        {label === 'Copied' ? <Check /> : <Copy />}
      </button>
      <span role="status">{label}</span>
    </div>
  )
}
