'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  createContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useContext,
  type ReactNode,
} from 'react'
import { Layers, LayoutGrid, Activity, Menu, X, ArrowUpRight, Play, Pause } from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'
import { modules, summary, type Entry, type Context, nextTime, ticket, contextOf } from './model'

export const Brand = () => (
  <Link href="/" className="brand">
    <img src="/olyss.svg" alt="Olyss" width="135" height="46" />
  </Link>
)
export function Action({
  href,
  children,
  kind = '',
}: {
  href: string
  children: ReactNode
  kind?: string
}) {
  return (
    <Link className={'btn ' + kind} href={href}>
      {children}
      <ArrowUpRight />
    </Link>
  )
}
export function Modal({
  title,
  close,
  children,
  kind = '',
}: {
  title: string
  close: () => void
  children: ReactNode
  kind?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!,
      previous = document.activeElement as HTMLElement
    dialog.showModal()
    if (kind === 'sheet') dialog.focus({ preventScroll: true })
    return () => {
      dialog.close()
      previous?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={kind}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <div className="dialogTitle">
          <h2>{title}</h2>
          {kind === 'sheet' && <span className="tag">DEMO</span>}
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
const Session = createContext<{
  activity: Entry[]
  publish: (v: Entry[]) => void
  history: string[]
  record: (v: string) => void
  open: () => void
  modal: boolean
  context: Context
  choose: (v: Context) => void
  last: string
  reduced: boolean
}>({
  activity: [],
  publish: () => {},
  history: [],
  record: () => {},
  open: () => {},
  modal: false,
  context: 'general',
  choose: () => {},
  last: 'vision',
  reduced: false,
})
export const useSession = () => useContext(Session)
export function useLog(rows: Entry[]) {
  const { publish } = useSession()
  const serialized = JSON.stringify(rows)
  useEffect(() => {
    publish(JSON.parse(serialized))
    return () => publish([])
  }, [serialized, publish])
}
const cases =
  '01-intro 02-home 03-launcher 04-vision 05-agents 06-automation 07-voice 08-physical 09-retail 10-catalogue 11-counter 12-reception 13-dispatch 14-studio 15-contact 16-mobile-home 16-mobile-vision 16-mobile-activity'.split(
    ' ',
  )
const nav = [
  ['System', '/'],
  ['Modules', '/modules'],
  ['Products', '/products'],
  ['Use cases', '/#use-cases'],
  ['About', '/#about'],
]
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(),
    [modal, setModal] = useState(''),
    [last, setLast] = useState('vision'),
    [context, choose] = useState<Context>('general'),
    [activity, publish] = useState<Entry[]>([]),
    [history, save] = useState<string[]>([]),
    [reduced, reduce] = useState(false),
    [boot, setBoot] = useState(''),
    [keyboard, setKeyboard] = useState(false)
  const record = useCallback((v: string) => save((h) => (h[0] === v ? h : [v, ...h].slice(0, 24))), [])
  const close = () => setModal('')
  const contact = '/contact' + (context === 'general' ? '' : '?context=' + context)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => reduce(media.matches)
    change()
    media.addEventListener('change', change)
    const resize = () =>
      setKeyboard(!!window.visualViewport && visualViewport!.height < innerHeight * 0.76)
    window.visualViewport?.addEventListener('resize', resize)
    let id = '',
      seen = false
    try {
      if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_OLYSS_REVIEW === '1') {
        const value = sessionStorage.getItem('olyss:review') || ''
        if (cases.includes(value)) id = value
      }
      seen = !!sessionStorage.getItem('olyss:seen')
      sessionStorage.setItem('olyss:seen', 'yes')
    } catch {}
    const first =
      location.pathname === '/' &&
      !location.hash &&
      !location.search &&
      !seen &&
      !media.matches &&
      (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type !==
        'back_forward'
    if (id === '01-intro' || (!id && first)) setBoot(id ? 'hold' : 'start')
    let cancelled = false
    const timer = setTimeout(() => setBoot(''), id ? 600000 : 1500)
    if (id) {
      if (id === '16-mobile-activity') setTimeout(() => setModal('summary'), 50)
      setTimeout(async () => {
        await document.fonts.ready
        await Promise.allSettled(
          Array.from(document.images)
            .filter((i) => i.loading !== 'lazy')
            .map((i) => i.decode()),
        )
        if (cancelled) return
        if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
        document.documentElement.dataset.olyssReady = id
      }, 400)
    }
    const skip = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') setBoot('')
    }
    window.addEventListener('keydown', skip)
    return () => {
      cancelled = true
      delete document.documentElement.dataset.olyssReady
      clearTimeout(timer)
      window.removeEventListener('keydown', skip)
      media.removeEventListener('change', change)
      window.visualViewport?.removeEventListener('resize', resize)
    }
  }, [])
  useEffect(() => {
    close()
    if (path !== '/') setBoot('')
    const m = modules.find(([id]) => path === '/modules/' + id)
    if (m) {
      setLast(m[0])
      record(m[1] + ' module opened')
    }
    if (path.startsWith('/products/')) choose(contextOf(path.split('/')[2]) || 'general')
  }, [path, record])
  const links = nav.map(([name, href]) => (
    <Link key={href} href={href} onClick={close} aria-current={path === href ? 'page' : undefined}>
      {name}
    </Link>
  ))
  const bar = (active = false) => (
    <nav className="bottom" aria-label="Mobile">
      <Link className={!active && path === '/' ? 'on' : ''} onClick={close} href="/">
        <Layers />
        System
      </Link>
      <Link
        onClick={close}
        className={!active && path.startsWith('/modules') ? 'on' : ''}
        href="/modules"
      >
        <LayoutGrid />
        Modules
      </Link>
      <button className={active ? 'on' : ''} onClick={() => setModal(active ? '' : 'activity')}>
        <Activity />
        Activity
      </button>
    </nav>
  )
  const list = modal === 'summary' ? summary : activity
  const completed =
    list.at(-1)?.[1] === 'Message simulated' && list.length === 3 && list[0][1] === 'Bag detected'
  if (path === '/admin') return <main id="main">{children}</main>
  return (
    <MotionConfig reducedMotion="user">
      <Session.Provider
        value={{
          activity,
          publish,
          history,
          record,
          open: () => setModal('activity'),
          modal: !!modal,
          context,
          choose,
          last,
          reduced,
        }}
      >
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header data-olyss-part="header">
          <div className="wrap">
            <Brand />
            <nav>{links.slice(0, 3)}</nav>
            <Action href={contact}>Contact us</Action>
            <button aria-label="Open menu" className="phone" onClick={() => setModal('menu')}>
              <Menu />
            </button>
          </div>
        </header>
        <main id="main">{children}</main>
        {!keyboard && bar()}
        {modal === 'menu' ? (
          <Modal title="Menu" close={close}>
            <nav className="menu">
              {links}
              <Link onClick={close} href={contact}>
                Contact us ↗
              </Link>
            </nav>
          </Modal>
        ) : (
          modal && (
            <Modal title="Activity log" kind="sheet" close={close}>
              {list.map(([t, n, d]) => (
                <div className="sheetRow" key={t + n}>
                  <i />
                  <time>{t}</time>
                  <b>
                    {n}
                    {!completed && <small>{d}</small>}
                  </b>
                </div>
              ))}
              {!list.length && <p>No events yet.</p>}
              {completed ? (
                <>
                  <h3>{ticket} is ready.</h3>
                  {path === '/' ? (
                    <button
                      className="btn"
                      onClick={() => {
                        close()
                        window.dispatchEvent(new Event('replay'))
                      }}
                    >
                      Replay demo
                    </button>
                  ) : (
                    <Link className="btn" href="/?play=1" onClick={close}>
                      Replay demo
                    </Link>
                  )}
                </>
              ) : path === '/' ? (
                <button
                  className="btn"
                  onClick={() => {
                    close()
                    window.dispatchEvent(new Event('replay'))
                  }}
                >
                  Replay demo
                </button>
              ) : null}
              {history.length > 0 && modal !== 'summary' && (
                <details>
                  <summary>Session history</summary>
                  {history.map((v, i) => (
                    <p key={i}>{v}</p>
                  ))}
                </details>
              )}
              {bar(true)}
            </Modal>
          )
        )}
        {boot && (
          <div className={'boot dots ' + boot}>
            <section data-olyss-part="boot-panel" className="corners">
              <Brand />
              <div>OLYSS INTELLIGENCE SYSTEM</div>
              <p>Initializing environment…</p>
              {[
                'Vision systems',
                'Voice intelligence',
                'Autonomous agents',
                'Automation systems',
                'Physical AI',
              ].map((v, i) => (
                <div className="check" key={v} style={{ animationDelay: 0.2 + i * 0.18 + 's' }}>
                  {v}
                  <i /> Online
                </div>
              ))}
              <div className="progress" />
              <div className="ready">
                <b>System ready.</b> DEMO
              </div>
            </section>
            <button onClick={() => setBoot('')}>Skip intro</button>
          </div>
        )}
      </Session.Provider>
    </MotionConfig>
  )
}

export function Dock({ active }: { active?: string }) {
  const { last } = useSession()
  const path = usePathname()
  return (
    <nav data-olyss-part="dock" className="dock" aria-label="Demo modules">
      {modules.map(([id, name], i) => (
        <Link
          key={id}
          href={'/modules/' + id}
          aria-current={path === '/modules/' + id ? 'page' : undefined}
          className={id === (active || last) ? 'on' : ''}
        >
          <span>0{i + 1}</span>
          {name}
          {id === (active || last) && <motion.div layoutId="selected" transition={{ duration: 0.2 }} />}
        </Link>
      ))}
    </nav>
  )
}
export function Log({ home = false, rows }: { home?: boolean; rows: Entry[] }) {
  const { open } = useSession()
  return (
    <aside className="log" data-olyss-part={home ? 'home-log' : undefined}>
      <button onClick={open}>
        Activity log <span className={home ? 'tag' : ''}>DEMO</span>
      </button>
      <div aria-live="polite" aria-relevant="additions text">
        {rows.map(([t, n, d]) => (
          <div className="event" key={t + n}>
            <time>{t}</time>
            <b>
              <i />
              {n}
            </b>
            <span>{d}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}
export function useClock(max: number, initial = max, audio = false) {
  const { modal, reduced } = useSession()
  const [t, seek] = useState(initial),
    [running, run] = useState(false),
    [started, start] = useState(false)
  const playing = running && !modal
  useEffect(() => {
    if (!playing) return
    let frame = 0,
      last = performance.now()
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      seek((v) => nextTime(v, dt, max))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const hide = () => {
      if (document.hidden) run(false)
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [playing, max])
  useEffect(() => {
    if (t >= max) run(false)
  }, [t, max])
  const instant = reduced && !audio
  const playFrom = useCallback(
    (position: number) => {
      start(true)
      seek(instant ? max : position)
      run(!instant)
    },
    [max, instant],
  )
  const replay = useCallback(() => playFrom(0), [playFrom])
  function toggle() {
    if (t === max || instant) replay()
    else {
      start(true)
      run(!running)
    }
  }
  return { t, seek, run, playing, started, replay, playFrom, toggle, max }
}
export type Clock = ReturnType<typeof useClock>
export const PlayIcon = ({ playing = false }) =>
  playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />
export function Range({
  value,
  max,
  onChange,
  label,
  min = 0,
  step = 0.01,
  disabled = false,
}: {
  value: number
  max: number
  onChange: (n: number) => void
  label: string
  min?: number
  step?: number
  disabled?: boolean
}) {
  return (
    <input
      aria-label={label}
      type="range"
      value={value}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onChange={(e) => onChange(+e.target.value)}
      style={{ '--pct': ((value - min) / (max - min)) * 100 + '%' } as React.CSSProperties}
    />
  )
}
export function Switch({
  label,
  on,
  change,
  disabled = false,
}: {
  label: string
  on: boolean
  change: () => void
  disabled?: boolean
}) {
  return (
    <button className="switch" role="switch" aria-checked={on} onClick={change} disabled={disabled}>
      <span />
      {label}
    </button>
  )
}
