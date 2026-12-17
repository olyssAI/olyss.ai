'use client'
// Orthographic projection. Solve the shoulder and elbow in the radial plane
// after the turntable rotates towards the moving wrist.
type Point = [number, number, number]
const project = ([x, y, z]: Point) => [x, y - 0.24 * z]
function link(a: Point, b: Point, width: number) {
  const [x, y] = project(a),
    [u, v] = project(b)
  const angle = (Math.atan2(v - y, u - x) * 180) / Math.PI,
    length = Math.hypot(v - y, u - x)
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ')'}>
      <path
        d={'M0 ' + -width / 2 + ' Q' + length / 2 + ' ' + -width * 0.92 + ' ' + length + ' ' + -width / 2}
        fill="none"
        stroke="#1a1c21"
        strokeWidth={10}
      />
      <rect
        y={-width / 2}
        width={length}
        height={width}
        fill="url(#arm)"
        stroke="#a4acba"
        strokeWidth={2}
        rx={15}
      />
      <rect x={length - 59} y={-width / 2} width={16} height={width} fill="url(#blueJoint)" />
      {[0, length].map((k) => (
        <g key={k} transform={'translate(' + k + ',0)'}>
          <circle r={width * 0.64} fill="url(#steel)" stroke="#868b92" />
          <circle r={width * 0.56} fill="url(#arm)" />
          <circle r={width * 0.42} fill="url(#arm)" stroke="#c4c8ce" />
          {[0, 60, 120, 180, 240, 300].map((n) => (
            <circle
              key={n}
              transform={'rotate(' + n + ')'}
              cx={width * 0.49}
              r="3"
              fill="#42434b"
              stroke="#888"
            />
          ))}
        </g>
      ))}
    </g>
  )
}
function step(t: number, a: number, b: number) {
  const f = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return f * f * (3 - 2 * f)
}
export default function Arm({ t, tray = false }: { t: number; tray?: boolean }) {
  const slide = step(t, 3, 5.3),
    lift = step(t, 2.2, 3) - step(t, 5.3, 5.75)
  const x = 614 + 359 * slide,
    z = slide * 225,
    y = 445 - 36 * slide - 115 * lift
  const aperture = 95 - 25 * (step(t, 1.8, 2.2) - step(t, 5.75, 5.9))
  const wrist: Point = [x, y - 237 - 57 * (1 - step(t, 1.2, 1.8) + step(t, 5.9, 6)), z]
  const shoulder: Point = [274, 269, 0],
    r = Math.hypot(x - 274, z),
    dy = wrist[1] - 269
  const theta = Math.atan2(dy, r) - Math.acos(Math.hypot(dy, r) / 800)
  const elbow: Point = [
    274 + (400 * Math.cos(theta) * (x - 274)) / r,
    269 + 400 * Math.sin(theta),
    (400 * Math.cos(theta) * z) / r,
  ]

  const shift = 222,
    scale = 490 / (490 + shift)
  return (
    <div className="plate lab">
      <svg
        role="img"
        aria-label={
          tray
            ? 'Gripper moving a steel tray to assembly'
            : t < 2.2
              ? 'Aligning with the parcel'
              : t < 5.75
                ? 'Gripping and moving parcel to Lane B'
                : 'Parcel released on Lane B'
        }
        viewBox="0 0 1220 493"
        style={{ width: '100%', height: '100%' }}
      >
        <defs>
          {[
            ['steel', '#858995', '#f8faff', '#b3b8c3', '#fff', '#818890'],
            ['blueJoint', '#0125af', '#448aff', '#001cba'],
            ['arm', '#fff', '#f2f3f8', '#dadbe0', '#fefefe'],
            ['kraft', '#c6a073', '#edcaa0', '#cea375'],
            ['lab', '#d1d7df', '#f9fbff', '#dce1ea'],
          ].map(([id, ...stops]) => (
            <linearGradient key={id} id={id} x2={id === 'steel' ? 1 : 0} y2={id === 'steel' ? 0 : 1}>
              {stops.map((c, i) => (
                <stop key={i} stopColor={c} offset={i / (stops.length - 1)} />
              ))}
            </linearGradient>
          ))}
          <filter id="blur">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <rect width="1220" height="493" fill="url(#lab)" />
        <g transform={'translate(0 ' + 493 * (1 - scale) + ') scale(1 ' + scale + ')'}>
          <g filter="url(#blur)">
            {[0, 210, 740, 1130].map((n) => (
              <rect key={n} x={n} y={-shift} width="42" height={330 + shift} fill="url(#steel)" />
            ))}
            <rect y={-shift + 24} x="90" width="1000" height="20" fill="white" />
          </g>
          <rect y="334" width="1220" height="165" fill="url(#arm)" />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} stroke="#cdd3de" d={'M' + i * 56 + ' 493L' + (290 + i * 30) + ' 334'} />
          ))}
          <path fill="url(#steel)" d="M773 304H963L1290 450V500H955L773 344Z" />
          {Array.from({ length: 17 }, (_, i) => (
            <rect
              key={i}
              x={785 + i * 12}
              y={302 + i * 10}
              width={180 + i * 6}
              height={11}
              rx={5}
              fill="url(#arm)"
              stroke="#9296a0"
            />
          ))}
          <path d="M897 347H1031L1050 362H916Z" stroke="#164bff" strokeWidth={3} fill="white" />
          <ellipse
            cx={x}
            cy={450 - 90 * slide}
            rx="84"
            ry="11"
            opacity={0.3 - 0.19 * lift}
            filter="url(#blur)"
          />
          <ellipse cx="270" cy="435" rx="154" ry="15" opacity=".25" filter="url(#blur)" />
          <rect x="174" y="270" width="185" height="155" fill="url(#steel)" rx="25" />
          <rect x="130" y="405" width="268" height="33" fill="url(#steel)" stroke="#808389" rx="11" />
          {link(shoulder, elbow, 93)}
          {link(elbow, wrist, 73)}
          <path
            d="M614 345 Q837 90 973 254"
            fill="none"
            stroke="#164bff"
            strokeWidth="2"
            strokeDasharray="10 6"
          />
          <g transform={'translate(' + x + ' ' + (y - z * 0.24) + ')'}>
            {tray ? (
              <>
                <path d="M-70 -86L-80 -101H60L70 -86Z" fill="#eff3fa" />
                <rect x="-70" y="-86" width="140" height="86" fill="url(#steel)" stroke="#758397" />
                {[0, 1, 2, 3, 4].map((i) => (
                  <rect key={i} x={-60 + i * 25} y="-80" width="13" height="70" rx="5" fill="url(#arm)" />
                ))}
              </>
            ) : (
              <>
                <path d="M-70 -86L-80 -101H60L70 -86Z" fill="#fae1c7" />
                <path d="M-70 0L-80 -14V-101L-70 -86Z" fill="#a88560" />
                <rect x="-70" y="-86" width="140" height="86" fill="url(#kraft)" stroke="#8a6b4b" />
                <rect x="31" y="-75" width="27" height="27" fill="#164bff" />
                {Array.from({ length: 13 }, (_, j) => (
                  <rect key={j} x={-56 + j * 4} y="-48" width={j % 3 === 0 ? 3 : 1.5} height="26" />
                ))}
              </>
            )}
          </g>
          <g transform={'translate(' + x + ' ' + project(wrist)[1] + ')'}>
            <rect x="-29" y="28" width="58" height="70" fill="url(#steel)" stroke="#616169" />
            <rect x="-107" y="95" width="214" height="34" rx="4" fill="url(#steel)" stroke="#78787c" />
            {[-1, 1].map((k) => (
              <g key={k}>
                <rect
                  x={k * aperture - (k === 1 ? 0 : 14)}
                  y="119"
                  width="14"
                  height="63"
                  fill="url(#steel)"
                  stroke="#67696c"
                />
                <rect x={k * aperture - 15} y="103" width="30" height="25" rx="6" fill="#34373d" />
              </g>
            ))}
          </g>
        </g>
      </svg>
      <b
        style={{
          position: 'absolute',
          bottom: '4%',
          left: '4%',
          background: 'white',
          padding: '.25em .6em',
          fontSize: 'max(12px,1.5cqw)',
        }}
      >
        {tray
          ? t < 2
            ? 'Grip · 2 kg'
            : t < 5.75
              ? 'Transfer · Cell B'
              : 'Placed · Cell B'
          : t < 1.2
            ? 'Detect · Lane A'
            : t < 2.2
              ? 'Pick · Align gripper'
              : t < 3
                ? 'Pick · Lift'
                : t < 5.3
                  ? 'Transfer · Lane B'
                  : t < 5.75
                    ? 'Place · Lower'
                    : 'Placed · Lane B'}
      </b>
    </div>
  )
}
