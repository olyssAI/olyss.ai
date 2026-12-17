'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { MessageSquareMore, UserRound, Mic, Database, Bot, ScanLine } from 'lucide-react'
import { type Context, type Entry, modules } from './model'
import { Selector } from './panel'
const scenarios = [
  {
    name: 'Customer Intelligence',
    image: 'arrival',
    input: 'Customer enters café',
    source: 'CCTV',
    signal: 'Guest entry',
    process: ['Recognition', 'Preferences', 'Visit patterns'],
    result: 'Customer profile',
    data: 'Alex Morgan · Gold',
    out: 'Recommendation',
    detail: 'Latte + croissant',
    icon: UserRound,
    events: [
      ['Guest entered', '18 inside'],
      ['Opt-in scan', '24 prior visits'],
      ['History linked', 'Iced Spanish Latte'],
      ['Pairing found', 'POS · $18.50'],
      ['Loyalty updated', '+55 points'],
      ['Sales analyzed', '200 orders today'],
    ],
  },
  {
    name: 'Voice Intelligence',
    image: 'wave',
    input: 'Friday appointment?',
    source: 'Phone',
    signal: 'Inbound',
    process: ['Listen', 'Find intent', 'Check times'],
    result: 'Calendar',
    data: '10 AM or 2 PM',
    out: 'Confirmation',
    detail: 'Friday · 2 PM',
    icon: Mic,
    events: [
      ['Call received', 'Reception'],
      ['Intent detected', 'Book a visit'],
      ['Slots checked', 'Two found'],
      ['Time selected', 'Friday · 2 PM'],
      ['CRM updated', 'Sample visit'],
      ['Draft prepared', 'Confirmation'],
    ],
  },
  {
    name: 'Autonomous Agents',
    image: 'cube',
    input: 'Two beds in Riyadh',
    source: 'WhatsApp',
    signal: 'New lead',
    process: ['Read request', 'Find listings', 'Qualify lead'],
    result: 'Property match',
    data: 'Al Malqa · 78K SAR',
    out: 'Viewing booked',
    detail: 'Saturday · Noon',
    icon: Bot,
    events: [
      ['Lead received', 'WhatsApp'],
      ['Budget found', '80,000 SAR'],
      ['Listings checked', 'Riyadh'],
      ['Lead qualified', 'Two matches'],
      ['Visit booked', 'Saturday · Noon'],
      ['CRM updated', 'Follow-up ready'],
    ],
  },
  {
    name: 'Business Automation',
    image: 'retail',
    input: 'Retail pilot enquiry',
    source: 'Facebook',
    signal: 'New form',
    process: ['Read lead', 'Score fit', 'Route to sales'],
    result: 'Lead qualified',
    data: 'Score · 86 / 100',
    out: 'Sales team',
    detail: 'Follow up in 24 h',
    icon: Database,
    events: [
      ['Form received', 'Facebook'],
      ['Lead scored', '86 / 100'],
      ['CRM synced', 'Sales lead'],
      ['Invite drafted', 'WhatsApp'],
      ['Team assigned', 'Riyadh'],
      ['Follow-up set', '24 hours'],
    ],
  },
  {
    name: 'Physical AI',
    image: 'lab',
    input: 'Parcel reaches line',
    source: 'Sensor',
    signal: 'Lane A',
    process: ['Perceive', 'Plan path', 'Move arm'],
    result: 'Route selected',
    data: 'Parcel B-17',
    out: 'Task complete',
    detail: 'Placed on Lane B',
    icon: ScanLine,
    events: [
      ['Object detected', 'Lane A'],
      ['Label read', 'B-17'],
      ['Path mapped', 'Lane B'],
      ['Grip confirmed', 'Parcel secure'],
      ['Arm moved', 'Transfer'],
      ['Placed', 'Lane B'],
    ],
  },
]
import { useSession, useLog, Log, Dock, PlayIcon, useClock } from './shell'
import s from './system.module.css'
const input = 'M360 266H377M485 266H510Q524 266 524 280V307'
const fork = 'M850 266H886Q908 266 908 244V185Q908 164 929 164H963'
const end = 'M850 266H886Q908 266 908 288V335Q908 356 929 356H963'
export function Core({ active = false }: { active?: boolean }) {
  return (
    <div className={s.core + ' ' + (active ? s.active : '')}>
      <img
        fetchPriority="high"
        src="/media/core.webp"
        alt="Exploded blue glass Olyss processor"
        width="464"
        height="490"
      />
    </div>
  )
}
export default function System({ auto }: { auto: boolean }) {
  const clock = useClock(9),
    { t, started, playing, replay, run } = clock
  const { choose, record, reduced } = useSession(),
    ref = useRef<HTMLElement>(null)
  const [index, set] = useState(0)
  const scene = scenarios[index],
    id = modules[index][0]
  const events: Entry[] = scene.events
    .slice(0, [1, 2, 4, 6, 7, 9].filter((at) => at <= t).length)
    .map(([title, detail], i) => ['19:28:0' + [1, 2, 4, 6, 7, 9][i], title, detail])
  useEffect(() => {
    choose(id as Context)
  }, [choose, id])
  useLog(events)
  useEffect(() => {
    if (auto && !clock.started) replay()
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) run(false)
      else choose(id as Context)
    })
    watch.observe(ref.current!)
    window.addEventListener('replay', replay)
    return () => {
      window.removeEventListener('replay', replay)
      watch.disconnect()
    }
  }, [auto, replay, run, choose, id])
  const latest = started ? events.at(-1)?.[1] : ''
  useEffect(() => {
    if (latest) record(latest)
  }, [latest, record])
  const link = '/modules/' + id
  return (
    <section ref={ref} className="wrap">
      <div className={s.hero}>
        <h1>
          Intelligence.
          <br />
          Connected to <br className="phone" />
          everything<span className="blue">.</span>
        </h1>
        <p className="desk">
          Olyss develops intelligent systems that see, understand, communicate and act across the digital
          and physical world.
        </p>
        <p className="phone">
          AI systems that see, understand, communicate and act across the digital and physical world.
        </p>
        <div className={s.actions}>
          <button className="btn" data-olyss-part="run-demo" onClick={clock.toggle}>
            {playing ? 'Pause' : t < 9 ? 'Resume' : started ? 'Replay demo' : 'Run demo'}{' '}
            <PlayIcon playing={playing} />
          </button>
          <Link className="desk" href="/modules">
            Explore modules
          </Link>
          <Selector
            label="Intelligence scenario"
            options={scenarios.map((s) => s.name)}
            value={index}
            change={(i) => {
              set(i)
              replay()
            }}
          />
        </div>
        <div className={s.meta + ' mono desk'}>
          OLYSS
          <br />
          INTELLIGENCE SYSTEM
          <hr />
          <i /> DEMO {playing ? 'RUNNING' : 'READY'}
        </div>
      </div>
      <div className={s.workspace} data-paused={!playing}>
        <div className={'dots ' + s.scene}>
          <svg
            className="wiring desk"
            viewBox="0 0 1266 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {[input, fork, end].map((d, j) => (
              <g key={d} opacity={t >= [2, 6, 7][j] ? 1 : 0.24}>
                <path d={d} />
                {t >= [3, 6, 7][j] && t < [4, 7, 8][j] && (
                  <path className="signal" pathLength="1" d={d} />
                )}
              </g>
            ))}
            <circle cx="377" cy="266" r="5" />
            <circle cx="963" cy="164" r="5" />
            <circle cx="963" cy="356" r="5" />
            <circle cx="850" cy="266" r="4" style={{ fill: 'var(--blue)' }} />
          </svg>
          <Link href={link} className={s.camera + ' desk'} data-olyss-part="home-camera">
            <img width="336" height="276" src={'/media/' + scene.image + '.webp'} alt={scene.input} />
            <span>
              <i /> {scene.input} <b>DEMO</b>
            </span>
            {index === 0 && t >= 1 && <em />}
          </Link>
          <Link href={link} className={s.vision + ' desk'}>
            <b>
              <i /> {scene.source}
            </b>
            {t >= 1 ? scene.signal : 'Listening'}
          </Link>
          <div className={s.title + ' corners desk'}>
            <b>Olyss</b>
            <span className="mono">
              {playing ? scene.process[t < 3 ? 0 : t < 5 ? 1 : 2].toUpperCase() : 'INTELLIGENCE SYSTEM'}
            </span>
          </div>
          <Link
            className={s.processor}
            href="/modules"
            aria-label="Explore modules"
            data-olyss-part="home-core"
          >
            <Core active={t >= 4 && t < 6} />
          </Link>
          <Link href={link} className={s.agent + ' desk'}>
            <b>
              <i /> {scene.result}
            </b>
            <span>
              <scene.icon />
              {t >= 6 ? scene.data : t >= 4 ? scene.process[1] : 'Awaiting input'}
            </span>
          </Link>
          <Link href={link} className={s.message + ' desk'}>
            <MessageSquareMore />
            <div>
              <b>{scene.out}</b>
              {t >= 7 ? scene.detail : 'Processing'}
            </div>
          </Link>
        </div>
        <Log home rows={events.slice(-3)} />
      </div>
      <Link className={s.strip + ' phone'} aria-live="polite" href={link}>
        {started ? latest || scene.input : scene.input} <span className="tag">DEMO</span>
      </Link>
      {reduced && (
        <div className={s.steps}>
          {scene.process.map((n, i) => (
            <button key={n} onClick={() => clock.seek([2, 6, 9][i])}>
              {n}
            </button>
          ))}
        </div>
      )}
      <Dock active={id} />
    </section>
  )
}
