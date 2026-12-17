'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Check, Split, Pause } from 'lucide-react'
import { Switch, useClock } from './shell'
import { type Selection, Panel, Segments, entries } from './panel'
import { execution, flows } from './flows'
export { flows }
const paths = ['M292 112H454', 'M746 112H908', 'M1054 185V283', 'M908 360H746', 'M454 360H292']
export function Automation({ index, select }: Selection) {
  const flow = flows[index],
    [branch, set] = useState(0),
    [enabled, toggle] = useState(flow.steps.map(() => true)),
    [decision, decide] = useState('')
  const clock = useClock(9, 0),
    { playing, run, t, seek } = clock
  const steps = execution(index, branch, enabled, decision)
  const waiting = steps[3].gate && t >= 4.5
  const elapsed = waiting ? 4.5 : t
  useEffect(() => {
    if (waiting) {
      run(false)
      seek(4.5)
    }
  }, [waiting, run, seek])
  function reset() {
    run(false)
    seek(0)
    decide('')
  }
  function start() {
    if (t === 9 || t === 0) {
      decide('')
      clock.replay()
    } else clock.toggle()
  }
  const count = Math.floor(elapsed / 1.5)
  const rows = entries(
    [
      ['Rule selected', flow.choices[branch]],
      ...steps.slice(0, count).map((s) => [s.title, s.detail]),
      ...(waiting
        ? [['Approval needed', 'Finance · $4,200']]
        : t === 9
          ? [['Simulation complete', steps.filter((s) => !s.skip).length + ' actions · Demo']]
          : []),
    ],
    '09:15',
    2,
  )
  return (
    <Panel
      id="automation"
      action="Run workflow"
      clock={clock}
      rows={rows}
      select={select}
      disabled={waiting || !enabled.some(Boolean)}
      onRun={start}
      extra={
        <button className="secondary" onClick={reset}>
          Reset
        </button>
      }
      footer={
        <div className="moreDemos">
          <span>Custom workflows</span>
          <Link href="/contact?context=automation">Discuss a custom workflow ↗</Link>
          <Link href="/modules/automation?scenario=pickup">Pickup alerts ↗</Link>
        </div>
      }
    >
      <div className="flowBar">
        <Split />
        <b>{flow.condition}</b>
        <Segments
          label={flow.condition}
          options={flow.choices}
          value={branch}
          change={(i) => {
            reset()
            set(i)
          }}
        />
      </div>
      <div className="pipeline dots">
        <svg className="wiring desk" viewBox="0 0 1200 472" preserveAspectRatio="none" aria-hidden>
          {paths.map((d, i) => (
            <g key={d} opacity={steps[i].skip || steps[i + 1].skip ? 0.24 : 1}>
              <path d={d} />
              {playing && !steps[i].skip && !steps[i + 1].skip && count === i && (
                <path className="signal" pathLength="1" d={d} />
              )}
            </g>
          ))}
        </svg>
        {steps.map((s, i) => (
          <div
            key={s.title}
            className={
              'node ' +
              (s.skip
                ? 'skipped'
                : i < count
                  ? 'done'
                  : i === count && (playing || waiting)
                    ? 'running'
                    : '')
            }
          >
            <div>
              <span className="eyebrow">0{i + 1}</span>
              <Switch
                label={s.title}
                on={enabled[i]}
                change={() => {
                  reset()
                  toggle(enabled.map((v, j) => (i === j ? !v : v)))
                }}
              />
            </div>
            <p>
              {waiting && i === 3 ? <Pause /> : i < count && !s.skip ? <Check /> : null}
              {waiting && i === 3 ? 'Awaiting approval' : s.detail}
            </p>
          </div>
        ))}
      </div>
      <div className="flowBar" role="status">
        {waiting ? (
          <>
            <b>Approve $4,200?</b>
            {['Approve', 'Reject'].map((n, i) => (
              <button
                className={'btn ' + (i ? 'outline' : '')}
                key={n}
                onClick={() => {
                  decide(i ? 'Rejected' : 'Approved')
                  clock.playFrom(4.5)
                }}
              >
                {n}
              </button>
            ))}
          </>
        ) : (
          <>
            <b>
              {!enabled.some(Boolean)
                ? 'Enable a step'
                : count === 6
                  ? 'Simulation complete'
                  : playing
                    ? 'Running'
                    : 'Simulation only'}
            </b>
            <div className="meter">
              <div style={{ width: (elapsed / 9) * 100 + '%' }} />
            </div>
            <span className="mono">{count} / 6</span>
          </>
        )}
      </div>
    </Panel>
  )
}
