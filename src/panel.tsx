'use client'
import { useEffect, type ReactNode } from 'react'
import Link from 'next/link'
import { Dock, Log, PlayIcon, useLog, useSession, type Clock } from './shell'
import { modules, type Entry, type Context } from './model'

const scope = [
  [
    'How cameras and business records connect',
    'Existing CCTV provides anonymous entry, movement and queue counts. The customer chooses whether to share a loyalty ID. Only an authorized POS or CRM connection can supply purchase history.',
    'Check-in and marketing permissions are independent. Switch off the loyalty check-in or a delivery channel to see what the system withholds.',
  ],
  [
    'From an AI receptionist to a voice-enabled business assistant',
    'Handle inbound phone calls and WhatsApp voice enquiries in multiple languages. An outbound agent can qualify a lead who requested a call, follow up on an order or offer a suitable appointment.',
    'Calendar, CRM and inventory records supply the answers. A customer can ask for a person and pass the conversation to the appropriate support team.',
  ],
  [
    'How agents work together',
    'Sales and support agents can meet customers on WhatsApp, Instagram, Facebook Messenger or your website. A knowledge base agent retrieves approved guidance. A CRM agent records the outcome.',
    'An internal assistant can assign research, compare supplier quotes and prepare a report. Email management agents classify requests, draft replies and route exceptions for staff review.',
  ],
  [
    'Connecting departments and business systems',
    'Custom APIs synchronize leads, inventory and invoices. AI can classify a support request or extract invoice fields. Rules then determine who needs to approve a change.',
    'An employee onboarding workflow can connect HR, IT and payroll. Appointment workflows can check availability, update a CRM and prepare opted-in reminders by WhatsApp or email.',
  ],
  [
    'Physical AI research and development',
    'We combine computer vision and sensor data with robotic manipulation, autonomous navigation and automated quality inspection for smart warehouses and manufacturing lines.',
    'Human-robot collaboration is illustrated by a production cell that holds a transfer while an operator loads the station. These research simulations use fictional inputs and control no equipment.',
  ],
]
export type Selection = { index: number; select: ReactNode }
export { Selector } from './selector'
export function entries(items: string[][], start = '17:28', interval = 1): Entry[] {
  return items.map(([name, detail], i) => [
    start + ':' + String(i * interval).padStart(2, '0'),
    name,
    detail,
  ])
}
export function Panel({
  id,
  select,
  clock,
  rows,
  action,
  extra,
  children,
  onRun,
  disabled,
  footer,
}: {
  id: Context
  select: ReactNode
  clock: Clock
  rows: Entry[]
  action: string
  extra?: ReactNode
  children: ReactNode
  onRun?: () => void
  disabled?: boolean
  footer?: ReactNode
}) {
  const index = modules.findIndex((m) => m[0] === id),
    [, name, title, lead] = modules[index]
  const { choose, record, open } = useSession()
  const { playing, t, started, max, run } = clock
  const last = rows.at(-1)
  useLog(rows)
  useEffect(() => {
    choose(id)
  }, [choose, id])
  const event = last?.[1]
  useEffect(() => {
    if (event && started) record(name + ' · ' + event)
  }, [record, event, started, name])
  useEffect(() => {
    if (!playing) return
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && e.boundingClientRect.bottom < 0 && !document.querySelector('dialog[open]'))
        run(false)
    })
    observer.observe(document.querySelector('.stage')!)
    return () => observer.disconnect()
  }, [playing, run])
  const resume = started && t > 0 && t < max
  return (
    <div className={'wrap demo intelligence ' + id}>
      <div className="transition" data-paused={!playing}>
        <div className="intro">
          <div className="crumb">
            <Link href="/">
              <span className="desk">System</span>
              <span className="phone">0{index + 1}</span>
            </Link>
            　/　{name}
          </div>
          <h1>
            {title}
            <span className="blue">.</span>
          </h1>
          <p>{lead}</p>
          <div className="tools">
            <button
              className={id === 'voice' ? 'secondary' : 'btn'}
              disabled={disabled}
              onClick={onRun || (() => (playing || resume ? clock.toggle() : clock.replay()))}
            >
              <PlayIcon playing={playing} />
              {playing ? 'Pause' : resume ? 'Resume' : action}
            </button>
            {select}
            {extra}
          </div>
        </div>
        <div className="stage">
          <div className="surface">{children}</div>
          <Log rows={rows.slice(-4)} />
        </div>
        <button className="latest" aria-live="polite" onClick={open}>
          <i />
          <time>{last?.[0]}</time>
          {last?.[1] || 'Activity log'}
        </button>
      </div>
      <Dock active={id} />
      {footer}
      <details className="scope">
        <summary>{scope[index][0]}</summary>
        {scope[index].slice(1).map((v) => (
          <p key={v}>{v}</p>
        ))}
        <Link className="textAction" href={'/contact?context=' + id}>
          Discuss {name} ↗
        </Link>
      </details>
    </div>
  )
}

export function Segments({
  options,
  value,
  change,
  label,
}: {
  options: string[]
  value: number
  change: (n: number) => void
  label: string
}) {
  return (
    <div className="segments" role="group" aria-label={label}>
      {options.map((v, i) => (
        <button key={v} aria-pressed={value === i} onClick={() => change(i)}>
          {v}
        </button>
      ))}
    </div>
  )
}
