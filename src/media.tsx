import { type CSSProperties } from 'react'
export function Cafe({
  detect = true,
  zone = false,
  time = 8,
  portrait = false,
  caption = false,
}: {
  detect?: boolean
  zone?: boolean
  time?: number
  portrait?: boolean
  caption?: boolean
}) {
  const offset = Math.max(0, Math.min(1, (8 - time) / 3))
  return (
    <div className={'plate ' + (portrait ? 'portrait' : '')}>
      <img
        src={'/media/' + (portrait ? 'portrait' : 'cafe') + '.webp'}
        alt="A barista places a paper bag labelled 042 on the pickup counter."
      />
      {caption && !portrait && (
        <>
          <span className="cameraLabel">
            <i /> CAM 01　 /　 Pickup counter
          </span>
          <span className="sim mono">SIMULATION</span>
        </>
      )}
      {zone && (
        <>
          <svg className="wiring" viewBox="0 0 1167 501" preserveAspectRatio="none" aria-hidden>
            <polygon points="375 437 700 335 1031 361 790 458" fill="#164bff44" strokeDasharray="9 4" />
          </svg>
          <span className="zone">Pickup zone · {time >= 6 ? 'Inside' : 'Outside'}</span>
        </>
      )}
      {detect && time >= 5 && (
        <div className="box" style={{ '--offset': offset } as CSSProperties}>
          <b>{portrait ? 'Bag' : 'Takeaway bag'}　98%</b>
          {!portrait && [0, 1, 2, 3, 4, 5].map((i) => <em key={i} />)}
        </div>
      )}
    </div>
  )
}
export function Retail({ detect = true }: { detect?: boolean }) {
  return (
    <div className="plate" data-olyss-part="retail-media">
      <img src="/media/retail.webp" alt="Five shoppers queue for two staffed tills." />
      <span className="cameraLabel mono">DEMO　 /　 CAMERA 02</span>
      {detect && (
        <>
          <svg className="wiring" viewBox="0 0 879 527" preserveAspectRatio="none" aria-hidden>
            <path
              strokeWidth="3.8"
              d="M101 224L154 205M190 189L210 182L222 190M267 220L283 230M332 265L367 288M423 322L443 335M510 376L586 425L452 504L101 224"
            />
            <path stroke="white" strokeWidth="6" d="M333 270L387 152" />
            <path d="M333 270L387 152" />
            <circle cx="333" cy="270" r="5" />
          </svg>
          <b className="queue mono">Queue　5 people</b>
        </>
      )}
    </div>
  )
}
export function Lab({ time = 0 }: { time?: number }) {
  return (
    <div className="plate lab">
      <img
        src="/media/lab.webp"
        alt="A white robotic arm at the pick point beside a parcel and the Lane B conveyor."
      />
      <svg className="wiring" aria-hidden viewBox="0 0 1219 491">
        <path stroke="black" strokeWidth="1.5" d="M454 292h80l80 64M1076 292h-61l-42 70" />
        <path strokeDasharray="9 6" d="M614 356Q831 185 946 354" />
        <path d="M900 356L1001 356L1040 374H930Z" fill="#fff" />
        <path stroke="none" fill="var(--blue)" d="M946 354l-15-9 9-1 4-7Z" />
        <circle cx="614" cy="356" r="4" />
        <circle cx="973" cy="362" r="4" />
        {time > 0 && (
          <path
            strokeWidth="5"
            pathLength="1"
            strokeDasharray={time / 6 + ' 1'}
            d="M614 356Q831 185 946 354"
          />
        )}
      </svg>
      <b className="pick">Pick point</b>
      <b className="lane">Lane B</b>
    </div>
  )
}
