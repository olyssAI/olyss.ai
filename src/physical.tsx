'use client'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Maximize } from 'lucide-react'
import { Lab } from './media'
import { Panel, entries, type Selection } from './panel'
import { Modal, PlayIcon, Range, useClock } from './shell'
const Arm = dynamic(() => import('./arm'), { ssr: false, loading: () => <Lab /> })
export const machines = [
  {
    id: 'sorting',
    name: 'Robotic object sorting',
    events: [
      ['Parcel located', 'Camera · Lane A'],
      ['Barcode read', 'B-17 · Lane B'],
      ['Path planned', 'Pick and transfer'],
      ['Parcel picked', 'Gripper closed'],
      ['Parcel placed', 'Lane B'],
    ],
  },
  {
    id: 'navigation',
    name: 'Autonomous warehouse navigation',
    events: [
      ['Aisle scanned', 'Range sensor · A2'],
      ['Obstacle mapped', 'Pallet in route'],
      ['Detour selected', 'Bypass via side aisle'],
      ['Vehicle moving', 'Dock 03'],
      ['Vehicle docked', 'Route completed'],
    ],
  },
  {
    id: 'inspection',
    name: 'Manufacturing quality inspection',
    events: [
      ['Housing located', 'Camera 04 · Top'],
      ['Scratch measured', '8 mm detected'],
      ['Tolerance exceeded', 'Limit · 2 mm'],
      ['Defect marked', 'Quarantine lot 018'],
      ['Unit held', 'Review requested'],
    ],
  },
  {
    id: 'handling',
    name: 'Intelligent material handling',
    events: [
      ['Tray detected', 'Loading dock'],
      ['Load measured', 'Force sensor · 2 kg'],
      ['Grip adjusted', 'Low acceleration'],
      ['Tray lifted', 'Transfer to cell B'],
      ['Tray delivered', 'Assembly cell B'],
    ],
  },
  {
    id: 'operations',
    name: 'Smart industrial operations',
    events: [
      ['Line monitored', 'Sensor · Cell A'],
      ['Station occupied', 'Operator loading'],
      ['Transfer held', 'Await clear signal'],
      ['Clear signal received', 'Transfer resumed'],
      ['Cycle complete', 'Next load ready'],
    ],
  },
]
const phases = ['Perceive', 'Understand', 'Decide', 'Act']
const clamp = (n: number) => Math.max(0, Math.min(1, n))
// Project a warehouse floor onto the camera plane. Objects at the far end of the aisle recede.
function Warehouse({ t }: { t: number }) {
  const travel = clamp((t - 2) / 4)
  const progress = travel * travel * (3 - 2 * travel),
    z = clamp((progress - 0.17) / 0.66) * 0.73
  const x = 315 * (clamp(progress / 0.17) - clamp((progress - 0.83) / 0.17))
  const transform = (x: number, z: number) =>
    'translate(' +
    (610 + x / (1 + z)) +
    ' ' +
    (459 - (684 * z) / (1 + z)) +
    ') scale(' +
    1 / (1 + z) +
    ')'
  return (
    <svg
      role="img"
      aria-label="Autonomous vehicle navigating around a pallet to Dock 03"
      viewBox="0 0 1220 493"
      width="100%"
      height="100%"
    >
      <defs>
        {[
          ['aisle', '#c1cdd9', '#f6f9fa', '#dbe0e5'],
          ['shelf', '#758396', '#fefefe', '#b0bdca', '#69778b'],
          ['load', '#ead0a6', '#c7996b', '#bd8e60'],
          ['carton', '#ddb888', '#b58a5c'],
          ['blueSteel', '#2f72f8', '#1247ad', '#103478'],
          ['vehicle', '#fff', '#d9e0ef', '#8696ab'],
        ].map(([id, ...colors]) => (
          <linearGradient key={id} id={id} x2={id === 'shelf' ? 1 : 0} y2={id === 'shelf' ? 0 : 1}>
            {colors.map((color, i) => (
              <stop key={color} offset={i / (colors.length - 1)} stopColor={color} />
            ))}
          </linearGradient>
        ))}
        <filter id="shadow" x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <pattern id="grate" width="35" height="15" patternUnits="userSpaceOnUse">
          <path d="M0 2H35M0 6H35M0 10H35M0 14H35" stroke="#663a17" opacity=".08" />
        </pattern>
        <g id="sticker">
          <rect width="54" height="36" rx="1" fill="#f9f7f1" />
          <path stroke="#787167" strokeWidth="3" d="M6 8h41M6 14h16" />
          {Array.from({ length: 15 }, (_, i) => (
            <rect
              key={i}
              x={5 + i * 3}
              y="19"
              height={i % 3 === 0 ? 14 : 12}
              width={i % 4 === 0 ? 2 : 1.1}
              fill="#3c342c"
            />
          ))}
        </g>
        <linearGradient id="floorLight">
          <stop stopColor="#78869a" />
          <stop offset=".19" stopColor="#e0e4e7" />
          <stop offset=".5" stopColor="#fff" />
          <stop offset=".81" stopColor="#e0e4e7" />
          <stop offset="1" stopColor="#78869a" />
        </linearGradient>
      </defs>
      <rect width="1220" height="493" fill="url(#aisle)" />
      <rect width="1220" height="493" fill="url(#floorLight)" opacity=".8" />
      {[20, 52, 99, 162, 248, 363].map((y) => (
        <path key={y} d={'M0 ' + y + 'h1220'} stroke="#a9b2c1" opacity=".42" />
      ))}
      <path d="M525 0H695L815 493H405Z" fill="#fff" opacity=".52" filter="url(#shadow)" />
      {Array.from({ length: 15 }, (_, i) => (
        <path key={i} d={'M' + (70 + i * 77) + ' 493L610 -225'} stroke="#b9c4d0" opacity=".48" />
      ))}
      {[-1, 1].map((side) => (
        <g key={side} transform={'translate(610 0) scale(' + side + ' 1)'}>
          <path d="M182 0L510 493H650V0Z" fill="#1b2a41" opacity=".22" filter="url(#shadow)" />
          <path d="M150 0L470 493" stroke="#fff" strokeWidth="7" />
          {Array.from({ length: 9 }, (_, i) => {
            const s = 0.45 + i * 0.085
            return (
              <g
                key={i}
                transform={'translate(' + 550 * s + ' ' + (-225 + 684 * s) + ') scale(' + s + ')'}
              >
                {[0, 1, 2].map((j) => (
                  <g key={j} transform={'translate(0 ' + -180 * j + ')'}>
                    <path d="M0 0L-40 -54V-174L0 -145Z" fill={j === 1 ? '#a07d54' : '#96714e'} />
                    <rect y="-145" width="230" height="145" fill="url(#load)" />
                    <rect y="-145" width="220" height="145" fill="url(#grate)" />
                    <path
                      d="M-40 -114L0 -76H220M-40 -119L0 -81H220"
                      stroke="#432808"
                      strokeWidth="2"
                      fill="none"
                      opacity=".4"
                    />
                    <path
                      d="M-20 -160V-35M45 -145V0M145 -145V0"
                      stroke="#ecd7ac"
                      strokeWidth="11"
                      opacity=".35"
                    />
                    <use href="#sticker" x="26" y="-118" />
                    <use href="#sticker" x="26" y="-60" />
                    <path d="M-40 -62L0 -10H220" stroke="#80654c" fill="none" strokeWidth="12" />
                    <path d="M-48 -52L0 0H230" fill="none" stroke="url(#blueSteel)" strokeWidth="17" />
                  </g>
                ))}
                <rect x="-8" width="18" height="540" y="-540" fill="url(#shelf)" />
                <path d="M0 0V-540" stroke="#394556" strokeWidth="3" strokeDasharray="6 10" />
                <rect x="-12" y="-45" height="45" width="26" rx="3" fill="url(#blueSteel)" />
              </g>
            )
          })}
        </g>
      ))}
      <rect x="519" y="41" width="182" height="46" rx="5" fill="#fff" stroke="#164bff" />
      <text x="610" y="74" fill="#164bff" textAnchor="middle" fontSize="25">
        DOCK 03
      </text>
      <path
        d="M610 455H924L792 171H610"
        fill="none"
        stroke="#164bff"
        strokeWidth="5"
        strokeDasharray={t >= 1.5 ? '12 6' : '0 30'}
      />
      <g transform={transform(0, 0.31)}>
        <ellipse rx="144" ry="21" opacity=".26" filter="url(#shadow)" />
        <rect x="-117" y="-96" width="234" height="96" fill="url(#load)" />
        <path d="M-117 -96L-87 -127H87L117 -96Z" fill="#eed6b6" />
        <rect x="-117" y="-96" width="234" height="96" fill="url(#grate)" />
        <path d="M-7 -127H7L10 -96V-10H-10V-96Z" fill="#fff2d9" opacity=".55" />
        <path d="M-117 -96H117" stroke="#fff0ce" strokeWidth="2" />
        <use href="#sticker" x="-90" y="-77" />
        <path d="M-52 -127L-67 -96V-9M52 -127L67 -96V-9" stroke="#594941" strokeWidth="4" fill="none" />
        <rect x="-132" width="264" y="-10" height="22" fill="#59412f" />
        <rect x="-132" width="264" y="-10" height="6" fill="#946845" />
        {[-126, -12, 102].map((x) => (
          <rect key={x} x={x} y="-4" width="24" height="16" fill="url(#carton)" />
        ))}
        {t > 0.6 && (
          <rect x="-130" y="-138" height="154" width="260" stroke="#164bff" strokeWidth="4" fill="none" />
        )}
      </g>
      <g transform={transform(x, z)}>
        <ellipse rx="112" ry="23" opacity=".43" filter="url(#shadow)" />
        <ellipse rx="155" ry="32" fill="none" stroke="#164bff" strokeDasharray="10 4" />
        <rect x="-92" y="-45" width="184" height="46" rx="15" fill="#222939" />
        <path d="M-95 -62L-65 -121H65L95 -62" fill="#fff" />
        <rect x="-95" width="190" height="45" y="-66" rx="10" fill="url(#vehicle)" />
        <rect x="-74" y="-49" width="148" height="10" rx="5" fill="#164bff" />
        <path d="M-84 -69L-65 -113H65L84 -69Z" stroke="#c8d0dc" fill="url(#vehicle)" />
        <rect x="-23" y="-116" width="46" height="29" rx="9" fill="#243247" />
        <ellipse cy="-114" rx="23" ry="8" fill="url(#shelf)" />
        {[-1, 1].map((n) => (
          <g key={n}>
            <circle cx={n * 82} cy="-44" r="6" fill="#101318" />
            <rect x={n * 64 - 13} y="-16" width="26" height="16" rx="4" fill="#101318" />
            <path stroke="#c1d4ef" d={'M' + n * 43 + ' -81v-20'} />
          </g>
        ))}
        <path d="M-35 -35H35" stroke="#536575" strokeWidth="3" strokeDasharray="2 3" />
        <path d="M-21 -105H21" stroke="#b9f641" strokeWidth="5" />
      </g>
    </svg>
  )
}
export function Physical({ index, select }: Selection) {
  const [zoom, set] = useState(false)
  const machine = machines[index],
    clock = useClock(6, 0),
    { playing, t, seek, run, toggle } = clock
  const timeline = index === 0 ? [0, 0.6, 1.2, 2.2, 6] : [0, 0.6, 1.5, 2, 6]
  const n = timeline.filter((x) => t >= x).length - 1
  const logs = entries(machine.events.slice(0, n + 1), '09:02')
  const progress =
    index === 4
      ? t < 2
        ? 0
        : (t - 2) * 1.5
      : index === 3
        ? 6 * (0.5 - 0.5 * Math.cos((Math.PI * t) / 6))
        : t
  const content = (
    <div className="robot">
      <div className="robotMedia">
        {index === 1 ? (
          <Warehouse t={t} />
        ) : index === 2 ? (
          <div className="scan">
            <img src="/media/quality.webp" alt="Aluminium housing under inspection" />
            <span style={{ left: 10 + clamp(t / 2) * 62 + '%' }} />
            {t >= 0.6 && <b>8 mm</b>}
            {t >= 2 && <strong style={{ width: clamp((t - 2) / 4) * 100 + '%' }} />}
          </div>
        ) : progress === 0 && index !== 3 ? (
          <Lab />
        ) : (
          <Arm t={progress} tray={index === 3} />
        )}
        <div className="annotation">
          {phases[Math.min(3, n)]}　/　{machine.events[n][0]}
        </div>
        <button
          className="zoom"
          onClick={() => set(!zoom)}
          aria-label={zoom ? 'Exit enlarged view' : 'Enlarge simulation'}
        >
          <Maximize />
        </button>
      </div>
      <div className="controls">
        <span className="tag">SIMULATION</span>
        <button aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
          <PlayIcon playing={playing} />
        </button>
        <Range label="Simulation time" value={t} max={6} onChange={seek} />
        {phases.map((p, i) => (
          <button
            key={p}
            aria-pressed={Math.min(n, 3) === i}
            onClick={() => {
              run(false)
              seek(i === 3 ? 6 : timeline[i])
            }}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
  return (
    <Panel
      id="physical-ai"
      select={select}
      clock={clock}
      action="Run simulation"
      rows={logs}
      extra={
        <>
          <button
            className="secondary"
            onClick={() => {
              run(false)
              seek(0)
            }}
          >
            Reset
          </button>
          <span className="eyebrow">Research concept</span>
        </>
      }
    >
      {zoom ? (
        <Modal title={machine.name} kind="wide" close={() => set(false)}>
          {content}
        </Modal>
      ) : (
        content
      )}
    </Panel>
  )
}
