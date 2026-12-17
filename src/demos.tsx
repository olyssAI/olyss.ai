'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Database, MessageSquareMore, Split, RotateCcw, Mic, Play, Maximize } from 'lucide-react'
import { useSession, useClock, useLog, PlayIcon, Range, Switch, Log, Dock, Action, Modal } from './shell'
import { modules, summary, order, ticket, message, alertAt, type Entry } from './model'
import { Cafe, Retail, Lab } from './media'
import Voice from './voice'
import dynamic from 'next/dynamic'
const Arm = dynamic(() => import('./arm'), { ssr: false, loading: () => <Lab /> })
const durations = [12, 16, 3, 3, 6]
const times = [8, 8, 3, 3, 0]
const labels = ['Replay detection', 'Play sample', 'Run again', 'Run workflow', 'Run simulation']
type Settings = { id: string; scenario: string; limit: number; live: boolean; slot: string }
export const format = (n: number) => '00:' + String(Math.floor(n)).padStart(2, '0')
export default function Demo({ id, scenario, limit, live, slot }: Settings) {
  const index = modules.findIndex((m) => m[0] === id),
    [, name, title, lead] = modules[index]
  const { choose, record, open } = useSession()
  const clock = useClock(durations[index], times[index], index === 1),
    { t, playing, started, replay, toggle } = clock
  const retail = scenario === 'retail',
    failed = scenario === 'unmatched',
    trigger = !retail || alertAt(limit)
  const [send, setSend] = useState(true),
    [status, setStatus] = useState(true),
    [call, setCall] = useState(false),
    [expanded, setExpanded] = useState(false),
    [portrait, setPortrait] = useState(false)
  const [detect, setDetect] = useState(true),
    [zone, setZone] = useState(false)
  useEffect(() => {
    choose(retail ? 'retail-queue' : index === 1 ? 'voice' : index === 4 ? 'physical-ai' : 'cafe-pickup')
    const mq = matchMedia('(max-width:767px)')
    const check = () => setPortrait(mq.matches)
    check()
    mq.addEventListener('change', check)
    return () => mq.removeEventListener('change', check)
  }, [retail, index, choose])
  const compact = portrait && !expanded && !retail
  const source = retail ? '5 in queue' : ticket
  const recipient = retail ? 'Manager alert' : 'Customer message'
  const rows: Entry[][] = [
    retail
      ? [
          ['14:28:10', 'Scene loaded', 'Checkout'],
          ['14:28:12', '5 in queue', 'Limit ' + limit],
          ['14:28:13', trigger ? 'Threshold reached' : 'No alert needed', 'Camera 02'],
        ]
      : [
          ['14:28:10', 'Scene loaded', 'Café counter'],
          ['14:28:12', 'Bag detected', 'Inside pickup zone'],
          ['14:28:13', 'Event sent', 'Ready for matching'],
        ],
    [
      ['10:15:01', 'Call started', 'Sample audio'],
      ['10:15:04', 'Intent identified', 'Book a visit'],
      ['10:15:08', 'Times found', 'Two slots available'],
    ],
    [
      ['14:28:14', 'Ticket read', failed ? 'Order #024' : ticket],
      ['14:28:15', 'Order found', 'Two flat whites'],
      [
        '14:28:16',
        failed ? 'Staff review needed' : 'Match verified',
        failed ? 'Different number' : 'Ready for pickup',
      ],
    ],
    [
      ['14:28:17', trigger ? 'Trigger received' : 'No alert needed', source],
      [
        '14:28:18',
        send && trigger ? (retail ? 'Alert simulated' : 'Message simulated') : 'Message skipped',
        !trigger ? 'Below limit' : send ? (retail ? 'Floor manager' : 'Pickup reminder') : 'Disabled',
      ],
      [
        '14:28:19',
        status && trigger ? 'Status updated' : 'Status skipped',
        !trigger ? 'Below limit' : status ? 'Workflow complete' : 'Disabled',
      ],
    ],
    [
      ['09:02:10', 'Parcel located', 'Lane A'],
      ['09:02:11', 'Route selected', 'Lane B'],
      t >= 6
        ? ['09:02:16', 'Parcel placed', 'Lane B']
        : t >= 2.2
          ? ['09:02:13', 'Parcel picked', t >= 3 ? 'Moving to Lane B' : 'Gripper closed']
          : ['09:02:12', 'Path planned', 'Ready to move'],
    ],
  ]
  const count = [
    [0, 6, 7],
    [0, 4, 8],
    [0.4, 1.5, 3],
    [0, 1.5, 3],
    [0, 0, 0],
  ][index].filter((at) => t >= at).length
  const logs = rows[index].slice(0, count)
  useLog(index === 0 && compact && !started ? summary : logs)
  const event = started ? logs.at(-1)?.[1] : ''
  useEffect(() => {
    if (event) record(event)
  }, [event, record])
  const blocked = index === 3 && (!trigger || (!send && !status))
  const reset = () => {
    clock.run(false)
    clock.seek(0)
  }
  const start = () => {
    if (playing || (started && t > 0 && t < clock.max)) toggle()
    else replay()
  }
  const next = retail
    ? '/modules/automation?scenario=retail&limit=' + limit
    : '/modules/agents?scenario=pickup'
  const nextLabel = retail ? 'Open Automation' : 'Open Agents'
  const buttonText = playing ? 'Pause' : started && t > 0 && t < clock.max ? 'Resume' : labels[index]
  function expand() {
    if (expanded)
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLButtonElement>('.surface .enlarge,.surface .zoom')
          ?.focus({ preventScroll: true }),
      )
    setExpanded(!expanded)
  }
  useEffect(() => {
    if (!playing || expanded) return
    const target = document.querySelector('.stage')
    if (!target) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && entry.boundingClientRect.bottom < 0) clock.run(false)
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [playing, expanded, clock.run])
  const enlarge = (
    <button
      className="enlarge"
      onClick={expand}
      aria-label={expanded ? 'Exit enlarged view' : 'Enlarge viewer'}
    >
      <Maximize />
    </button>
  )
  const viewer = (
    <div className="visionPlayer">
      <div className="photo" data-olyss-part="vision-media">
        {retail ? (
          <Retail detect={detect && t >= 5} />
        ) : (
          <Cafe detect={detect} zone={zone} portrait={compact} time={t} caption />
        )}
        <div className="player">
          <button
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => {
              if (compact && (t < 8 || t === 12)) clock.playFrom(8)
              else toggle()
            }}
          >
            <PlayIcon playing={playing} />
          </button>
          <span className="mono">
            {format(compact ? Math.max(t - 8, 0) : t)} / {format(compact ? 4 : 12)}
          </span>
          <Range
            label="Detection time"
            max={12}
            min={compact ? 8 : 0}
            value={compact ? Math.max(8, t) : t}
            onChange={clock.seek}
          />
          {enlarge}
        </div>
      </div>
      <div className="controls">
        <Switch label="Show detections" on={detect} change={() => setDetect(!detect)} />
        {!retail ? (
          <Switch label="Pickup zone" on={zone} change={() => setZone(!zone)} />
        ) : (
          <span>
            Alert at {limit} {limit === 1 ? 'person' : 'people'}
          </span>
        )}
        <Action href={next}>{nextLabel}</Action>
      </div>
    </div>
  )
  const robot = (
    <div className="robot">
      <div className="robotMedia">
        {t === 0 ? <Lab /> : <Arm t={t} />}
        <button
          className="zoom"
          aria-label={expanded ? 'Exit enlarged view' : 'Enlarge simulation'}
          onClick={expand}
        >
          <Maximize />
        </button>
      </div>
      <div className="controls">
        <span className="tag">SIMULATION</span>
        <button aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
          <PlayIcon playing={playing} />
        </button>
        <Range label="Simulation time" value={t} max={6} onChange={clock.seek} />
        {['Detect', 'Pick', 'Place'].map((v, i) => (
          <button
            aria-pressed={i === (t < 1.2 ? 0 : t < 5.3 ? 1 : 2)}
            key={v}
            onClick={() => {
              clock.run(false)
              clock.seek([0, 2.95, 6][i])
            }}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  )
  const media = index === 0 ? viewer : robot
  return (
    <div className={'wrap demo ' + id + (retail ? ' retail' : '')}>
      <div className="transition" data-paused={!playing}>
        <div className="intro">
          <div className="crumb">
            <Link href="/">
              <span className="desk">System</span>
              <span className="phone">0{index + 1}</span>
            </Link>{' '}
            / {name}
          </div>
          <h1>
            {title}
            <span className="blue">.</span>
          </h1>
          <p>
            {retail ? (
              index === 0 ? (
                'Count the queue and check when the manager needs an alert.'
              ) : (
                'Alert the floor manager and update the till status.'
              )
            ) : index === 0 ? (
              <>
                <span className="desk">{lead}</span>
                <span className="phone">See when an order is ready.</span>
              </>
            ) : (
              lead
            )}
          </p>
          <div className="tools">
            {index === 1 && (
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
            )}
            <button
              className={index === 1 ? 'secondary' : 'btn'}
              disabled={blocked || (index === 3 && playing)}
              onClick={start}
            >
              {index === 0 ? (
                <RotateCcw />
              ) : index === 1 ? (
                <Play />
              ) : index === 4 ? (
                <PlayIcon playing={playing} />
              ) : null}
              {index === 3 && playing ? 'Running…' : buttonText}
              {index === 2 ? <RotateCcw /> : index === 3 ? <PlayIcon /> : null}
            </button>
            {index === 4 && (
              <button className="secondary" onClick={reset}>
                Reset
              </button>
            )}
            {blocked && (
              <p role="status">{trigger ? 'Choose at least one action.' : 'No alert needed'}</p>
            )}
          </div>
          {index === 0 && <span className="tag phone">DEMO</span>}
        </div>
        <div className="stage">
          <div className="surface">
            {index === 2 ? (
              <Agents t={t} failed={failed} />
            ) : index === 3 ? (
              <div className="workflow">
                <div className="dots diagram">
                  <svg className="wiring" viewBox="0 0 1204 474" aria-hidden preserveAspectRatio="none">
                    {[
                      'M392 234H543',
                      'M543 223H625Q645 223 645 203V147Q645 127 665 127H708',
                      'M543 249H625Q645 249 645 269V318Q645 338 665 338H708',
                    ].map((d, j) => (
                      <g key={j} opacity={trigger && [true, send, status][j] ? 1 : 0.16}>
                        <path d={d} />
                        {playing && [true, send, status][j] && (j === 0 ? t < 1 : t >= 1) && (
                          <path className="signal" pathLength="1" d={d} />
                        )}
                      </g>
                    ))}
                    <circle cx="393" cy="234" r="7" />
                    <circle cx="708" cy="127" r="7" />
                    <circle cx="708" cy="338" r="7" />
                  </svg>
                  <div className="trigger">
                    <img
                      src={retail ? '/media/retail.webp' : '/media/bag.webp'}
                      alt={retail ? 'Five shoppers in line' : 'Kraft bag on a blue platform'}
                    />
                    <div>
                      <b>{source}</b>
                      <p>{retail ? 'Limit ' + limit : 'Ready for pickup'}</p>
                    </div>
                    {trigger && <Check />}
                  </div>
                  <div className="router">
                    <Split />
                  </div>
                  {[
                    [recipient, retail ? 'Open another till.' : message],
                    ['Order system', retail ? 'Till requested' : 'Status updated to Ready'],
                  ].map(([a, b], i) => {
                    const enabled = trigger && (i ? status : send),
                      done = enabled && t >= (i ? 3 : 1.5)
                    return (
                      <div key={a} className={'output out' + i + (!enabled ? ' dim' : '')}>
                        {i ? <Database /> : <MessageSquareMore />}
                        <div>
                          <b>{retail && i ? 'Till system' : a}</b>
                          <p>{done ? b : enabled ? 'Pending' : 'Skipped'}</p>
                        </div>
                        {done && <Check />}
                      </div>
                    )
                  })}
                </div>
                <div className="controls">
                  <Switch label={recipient} disabled={playing} on={send} change={() => setSend(!send)} />
                  <Switch
                    label="Update status"
                    disabled={playing}
                    on={status}
                    change={() => setStatus(!status)}
                  />
                  <span className="mono">Demo only</span>
                </div>
              </div>
            ) : index === 1 ? (
              <Voice clock={clock} live={live} slot={slot} call={call} close={() => setCall(false)} />
            ) : expanded ? (
              <Modal
                title={index === 0 ? 'Detection controls' : 'Sorting simulation'}
                close={expand}
                kind="wide"
              >
                {media}
              </Modal>
            ) : (
              media
            )}
          </div>
          <Log rows={logs} />
        </div>
        <button className="latest" aria-live="polite" onClick={open}>
          <i />
          <time>{compact && index === 0 && !started ? '14:28:12' : logs.at(-1)?.[0]}</time>
          {compact && index === 0 && !started ? 'Bag detected' : logs.at(-1)?.[1] || 'Activity log'}
        </button>
      </div>
      <Dock active={id} />
    </div>
  )
}
function Agents({ t, failed }: { t: number; failed: boolean }) {
  return (
    <>
      <div className="diagram dots">
        <svg className="wiring" viewBox="0 0 1230 474" preserveAspectRatio="none" aria-hidden>
          {['M385 218H447Q456 218 456 227V244Q456 254 466 254H520', 'M761 219H860'].map((d, i) => (
            <g key={d}>
              <path d={d} />
              {t >= (i ? 1.5 : 0.4) && t < (i ? 2.5 : 1.4) && (
                <path className="signal" pathLength="1" d={d} />
              )}
            </g>
          ))}
          <circle cx="385" cy="218" r="6" />
          <circle cx="860" cy="219" r="6" />
        </svg>
        <div className="slip">
          <div>
            PICKUP<strong>#{failed ? '024' : order.id}</strong>
            {order.items}
            <div />
          </div>
        </div>
        <div className="cube">
          <img alt="" src="/media/cube.webp" />
          Order agent
        </div>
        <div className="verified">
          <h2>{t >= 1.5 ? ticket : 'Looking up…'}</h2>
          <p>
            {order.items}
            <br />
            Pickup　{order.time}
          </p>
          <b>
            {t < 3 ? (
              'Checking…'
            ) : failed ? (
              'Staff review needed'
            ) : (
              <>
                <Check /> Ticket matched
              </>
            )}
          </b>
        </div>
      </div>
      <div className="nextStep">
        <b>{failed ? 'Staff review needed' : 'Next step'}</b>
        <p>{failed ? 'Ticket #024 differs from order #042.' : 'Send a pickup message'}</p>
        {failed ? (
          <Action href="/modules/agents?scenario=pickup">Try sample order</Action>
        ) : t >= 3 ? (
          <Action href="/modules/automation?scenario=pickup">Open Automation</Action>
        ) : (
          <button disabled className="btn">
            Open Automation
          </button>
        )}
      </div>
    </>
  )
}
