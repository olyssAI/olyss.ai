'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Maximize } from 'lucide-react'
import { Panel, Segments, Selector, entries, type Selection } from './panel'
import { Modal, PlayIcon, Range, Switch, useClock } from './shell'
import { Analytics, Facts } from './analytics'
import { industries } from './industries-data'
import { money, metrics, periods } from './metrics'
export { industries }

const tabs = [
  'Live Vision',
  'Customer Intelligence',
  'Smart Analytics',
  'Loyalty & Retargeting',
  'Business Insights',
]
const labels = ['Arrival', 'Recognition', 'Preferences', 'Order', 'Campaign', 'Analytics']
const campaigns = [
  [
    'Favourite drink',
    'After the next visit',
    'Enjoy 15% off your favourite Iced Spanish Latte this weekend.',
  ],
  [
    'Re-engagement',
    'After 21 days without a visit',
    'It’s been a while since your last Spanish Latte. Enjoy 15% off your favourite drink this weekend.',
  ],
  [
    'Loyalty reward',
    'At 1,300 points',
    'Your Gold reward is ready. Pair your next latte with a complimentary croissant.',
  ],
  ['Birthday', 'On a shared birthday', 'Happy birthday, Alex! Your next cold drink is on us.'],
  [
    'Repeat purchase',
    'Seven days after a purchase',
    'Your usual Iced Spanish Latte? Add a chocolate croissant for $4 this Friday.',
  ],
]
const channels = ['WhatsApp', 'Email']
const number = (n: number) => n.toLocaleString('en-US')
const starts = [0, 4, 9, 13, 17, 21]
export function Vision({ index, select, initial }: Selection & { initial: string }) {
  const cafe = index === 0,
    business = industries[index]
  const [tab, setTab] = useState(0),
    [member, identify] = useState(initial !== 'anonymous'),
    [addOn, pair] = useState(true),
    [period, setPeriod] = useState(0),
    [channel, setChannel] = useState(0),
    [allowed, consent] = useState([initial !== 'anonymous', false]),
    [campaign, offer] = useState(0),
    [preview, setPreview] = useState(false),
    [zoom, enlarge] = useState(false),
    [overlay, detect] = useState(true)
  const clock = useClock(cafe ? 24 : 12, cafe ? (initial === 'preferences' ? 12 : 8) : 0),
    { t, playing, seek, run } = clock
  const stage = cafe ? starts.filter((s) => t >= s).length - 1 : Math.min(5, Math.floor(t / 2))
  const entered = t >= 1,
    ordered = stage >= 3,
    known = member && stage > 0
  const price = addOn ? 18.5 : 12.5,
    earned = Math.floor(price * 3)
  const points = 1250 + (ordered ? earned : 0)
  const eligible = member && allowed[channel]
  const [offerName, trigger, copy] = campaigns[campaign]
  const customerEvents = [
    [1, 'Customer entered', 'Camera 01'],
    [1.5, 'Entry detected', 'Inbound crossing'],
    [2, 'Occupancy updated', '17 → 18 guests'],
    [
      3,
      member ? 'Customer recognition initiated' : 'Anonymous visit',
      member ? 'Awaiting loyalty scan' : 'No identity requested',
    ],
    [4, member ? 'Consent verified' : 'No check-in', member ? 'Opt-in loyalty scan' : 'Counting only'],
    [
      5,
      member ? 'Customer recognized' : 'Identity unavailable',
      member ? 'Alex Morgan · Gold' : 'No profile lookup',
    ],
    [7, member ? 'History retrieved' : 'Dwell measured', member ? '24 previous visits' : 'Camera 01'],
    [9, member ? 'Preferences analyzed' : 'Queue updated', member ? 'Cold beverages' : '4 people'],
    [11, member ? 'Pairing suggested' : 'Wait estimated', member ? 'Chocolate croissant' : '3 minutes'],
    [13, 'Order synchronized', 'POS · ' + money(price)],
    [14, member ? 'Purchase history updated' : 'Anonymous sale', member ? 'Visit 25' : 'No CRM write'],
    [
      15,
      member ? 'Points calculated' : 'Loyalty skipped',
      member ? '+' + earned + ' points' : 'Not enrolled',
    ],
    [16, member ? 'Profile enriched' : 'Sales updated', member ? 'Cold drink · Gold' : 'POS only'],
    [17, 'Channel checked', eligible ? channels[channel] + ' opt-in' : 'No permission'],
    [19, eligible ? 'Offer prepared' : 'Campaign blocked', eligible ? offerName : 'No message'],
    [20, eligible ? 'Preview only' : 'Identity protected', 'Nothing sent'],
    [21, 'Footfall calculated', '240 visitors'],
    [22, 'POS totals reconciled', '200 orders'],
    [24, 'Insights prepared', 'Evening peak'],
  ] as [number, string, string][]
  const events = cafe
    ? customerEvents.filter(([at]) => t >= at).map(([, title, detail]) => [title, detail])
    : business.steps.slice(0, stage + 1)
  const rows = entries(events, '19:28', cafe ? 1 : 2)
  if (cafe)
    rows.forEach((row, i) => {
      row[0] = '19:28:' + String(Math.floor(customerEvents[i][0])).padStart(2, '0')
    })
  if (!rows.length) rows.push(['19:28:00', 'Camera connected', 'Entrance · anonymous'])
  const report = tab === 2 || tab === 4
  const m = metrics(report ? period : 0, addOn, member)
  if (tab !== 0)
    rows.push(['19:28:25', (cafe ? tabs : businessTabs)[tab], report ? periods[period] : business.name])
  if (cafe && tab === 3)
    rows.push(
      [
        '19:28:26',
        eligible ? channels[channel] + ' permitted' : 'Campaign blocked',
        eligible ? offerName : 'Opt-in required',
      ],
      ['19:28:27', preview && eligible ? 'Workflow simulated' : 'Preview only', 'Nothing sent'],
    )
  if (report)
    rows.push(
      ['19:28:28', 'Camera activity', periods[period]],
      [
        '19:28:29',
        cafe ? 'POS · ' + m.count + ' orders' : business.system,
        cafe ? money(m.gross) : business.measurement,
      ],
    )
  const snapshot = cafe
    ? stage === 0
      ? entered
        ? 'arrival'
        : 'door'
      : stage < 4
        ? 'order'
        : 'floor'
    : business.image
  function jump(i: number) {
    run(false)
    setTab(0)
    seek(cafe ? [3, 8, 12, 16, 20, 24][i] : i * 2 + 2 - (i === 5 ? 0 : 0.01))
  }
  function view(i: number) {
    run(false)
    setTab(i)
    setPreview(false)
    if (i && cafe && t < 8) seek(8)
  }
  const profile = (
    <>
      <div className="eyebrow">Authorized CRM + loyalty</div>
      <h2>{tab !== 0 || t >= 5 ? 'Alex Morgan' : 'Checking account…'}</h2>
      {(tab !== 0 || t >= 5) && <p>Returning customer · Gold</p>}
      <Facts
        items={[
          ['Total visits', ordered ? 25 : 24],
          ['Last visit', ordered ? 'Today' : '3 days ago'],
          ['Average spend', money(ordered ? (444 + price) / 25 : 18.5)],
          ['Preferred hours', '5 PM–7 PM'],
          ['Favourite', 'Iced Spanish Latte'],
          ['Category', 'Cold beverages'],
          ['Points', number(points)],
        ].slice(0, tab === 0 && stage === 1 ? Math.max(0, Math.floor((t - 5) * 2.5)) : 7)}
      />
    </>
  )
  const anonymous = (
    <>
      <div className="eyebrow">Camera only</div>
      <h2>Anonymous guest</h2>
      <p>
        No customer history, loyalty updates or personalized offers. A loyalty check-in requires
        permission.
      </p>
    </>
  )
  const preferences = (
    <>
      <div className="eyebrow">Staff recommendation</div>
      <h2>Offer the usual?</h2>
      <p>Alex usually orders an Iced Spanish Latte and occasionally adds a chocolate croissant.</p>
      <Facts
        items={[
          ['Latte orders', ordered ? '17 of 25' : '16 of 24'],
          ['With croissant', ordered ? (addOn ? '7 of 17' : '6 of 17') : '6 of 16'],
          ['Visit frequency', 'Twice weekly'],
          ['Last 30 days', ordered ? '9 visits · up from 6' : '8 visits · up from 6'],
        ]}
      />
    </>
  )
  const order = (
    <>
      <div className="eyebrow">POS · {member ? 'Linked purchase' : 'Guest purchase'}</div>
      <h2>{money(price)}</h2>
      <Facts
        items={[
          ['Iced Spanish Latte', '$12.50'],
          ['Chocolate croissant', addOn ? '$6.00' : '—'],
          ['Points earned', member ? '+' + earned : '—'],
          ['Balance', member ? number(points) : '—'],
        ]}
      />
      <Switch
        label="Add croissant"
        on={addOn}
        change={() => {
          run(false)
          pair(!addOn)
        }}
      />
      <p className="source">
        {member ? 'Three points per dollar, rounded down.' : 'No loyalty record connected.'}
      </p>
    </>
  )
  const campaignPanel = member ? (
    <>
      <div className="eyebrow">{channels[channel]} · Simulation</div>
      <h2>{offerName}</h2>
      <p>{eligible ? copy : 'No offer prepared. This channel needs its own opt-in.'}</p>
      <p className="source">{eligible ? trigger + ' · Preview only' : 'Delivery blocked'}</p>
      <button className="textAction" onClick={() => view(3)}>
        Explore workflow ↗
      </button>
    </>
  ) : (
    anonymous
  )
  const stageBody = [
    <>
      <div className="eyebrow">CCTV · Entrance</div>
      <h2>{entered ? 18 : 17} guests</h2>
      <p>
        {entered
          ? 'One new arrival. The visitor remains anonymous until they choose to check in.'
          : 'Watching the entry line. No customer data connected.'}
      </p>
    </>,
    member ? profile : anonymous,
    member ? preferences : anonymous,
    order,
    campaignPanel,
    <>
      <div className="eyebrow">CCTV + POS · Today</div>
      <h2>{m.conversion} conversion</h2>
      <Facts
        items={[
          ['Visitors', 240],
          ['Orders', 200],
          ['Average order', m.aov],
          ['Peak', '5 PM–7 PM'],
        ]}
      />
      <button className="textAction" onClick={() => view(2)}>
        Explore analytics ↗
      </button>
    </>,
  ][stage]
  const camera = (
    <div className={'cameraView ' + snapshot} data-olyss-part="vision-media">
      <img
        key={snapshot}
        className="transition"
        src={'/media/' + snapshot + '.webp'}
        alt={cafe ? (stage === 0 ? 'Café entrance' : 'Café customer journey') : business.name + ' camera'}
      />
      <div className="cameraHud">
        <span>
          <i /> CAM 0{cafe ? (stage === 0 ? 1 : stage < 4 ? 2 : 3) : index}　/　
          {cafe ? (stage === 0 ? 'Entry' : stage < 4 ? 'Counter' : 'Floor') : business.zones[0]}
        </span>
        <span>DEMO</span>
      </div>
      {overlay && (entered || !cafe) && (
        <div className="target" key={stage}>
          <b>
            {cafe
              ? known && stage < 4
                ? 'Opt-in scan'
                : stage >= 4
                  ? '18 guests'
                  : stage === 0
                    ? '+1 entry'
                    : 'Anonymous'
              : business.steps[stage][0]}
          </b>
        </div>
      )}
      <div className="player">
        <button aria-label={playing ? 'Pause' : 'Play'} onClick={clock.toggle}>
          <PlayIcon playing={playing} />
        </button>
        <span className="mono">00:{String(Math.floor(t)).padStart(2, '0')}</span>
        <Range label="Journey time" max={clock.max} value={t} onChange={seek} />
        <button
          className="enlarge"
          onClick={() => enlarge(!zoom)}
          aria-label={zoom ? 'Exit enlarged view' : 'Enlarge viewer'}
        >
          <Maximize />
        </button>
      </div>
    </div>
  )
  return (
    <Panel
      id="vision"
      select={select}
      clock={clock}
      rows={rows}
      action={cafe ? 'Run journey' : 'Run scenario'}
      onRun={() => {
        setTab(0)
        if (playing || (clock.started && t > 0 && t < clock.max)) clock.toggle()
        else clock.replay()
      }}
      extra={
        cafe ? (
          <Switch
            label="Loyalty check-in"
            on={member}
            change={() => {
              identify(!member)
              setPreview(false)
              run(false)
              if (member) consent([false, false])
            }}
          />
        ) : null
      }
      footer={
        <div className="moreDemos">
          <span>Additional demos</span>
          <Link href="/modules/vision?scenario=pickup">Pickup detection ↗</Link>
          <Link href="/modules/vision?scenario=retail">Retail queue ↗</Link>
        </div>
      }
    >
      <div className="visionSpace">
        <div className="phone">
          <Selector
            label="Vision workspace"
            options={cafe ? tabs : businessTabs}
            value={tab}
            change={view}
          />
        </div>
        <Segments
          label="Vision workspace"
          options={cafe ? tabs : businessTabs}
          value={tab}
          change={view}
        />
        {report ? (
          <Analytics
            key={tab}
            period={period}
            setPeriod={setPeriod}
            member={member}
            addOn={addOn}
            insights={tab === 4}
            business={business}
          />
        ) : tab === 0 ? (
          <>
            <div className="liveGrid">
              {zoom ? (
                <Modal title="Camera feed" kind="wide" close={() => enlarge(false)}>
                  {camera}
                </Modal>
              ) : (
                camera
              )}
              <div key={stage} className="readout transition">
                {cafe ? (
                  stageBody
                ) : (
                  <>
                    <span className="eyebrow">Step 0{stage + 1} / 06</span>
                    <h2>{business.steps[stage][0]}</h2>
                    <p>{business.steps[stage][1]}</p>
                    <Facts items={business.steps.slice(Math.max(0, stage - 2), stage + 1)} />
                  </>
                )}
              </div>
            </div>
            <div className="journey">
              <Segments
                label="Journey stage"
                value={stage}
                change={jump}
                options={cafe ? labels : business.steps.map((_, i) => '0' + (i + 1))}
              />
              <Switch label="Overlays" on={overlay} change={() => detect(!overlay)} />
            </div>
          </>
        ) : !cafe ? (
          <div className="analysisGrid transition">
            <div>
              <span className="eyebrow">{business.name}</span>
              <h2>{tab === 1 ? business.zones[0] : business.system}</h2>
              <p>{tab === 1 ? business.steps[1][1] : business.advice}</p>
              <button className="textAction" onClick={() => jump(tab === 1 ? 1 : 5)}>
                View on camera ↗
              </button>
            </div>
            <Facts items={business.steps.slice(tab === 1 ? 0 : 3, tab === 1 ? 3 : 6)} />
          </div>
        ) : !member ? (
          <div className="readout">{anonymous}</div>
        ) : tab === 1 ? (
          <div className="analysisGrid transition">
            <div>{profile}</div>
            <div>
              {preferences}
              <details>
                <summary>Purchase & loyalty history</summary>
                <Facts
                  items={[
                    ...(ordered ? [['Today · Latte' + (addOn ? ' + pastry' : ''), money(price)]] : []),
                    ['3 days ago · Latte + pastry', '$18.50'],
                    ['6 days ago · Latte', '$12.50'],
                    ['Gold unlocked', 'Visit 20'],
                    ['Prior 24 visits', '$444.00'],
                  ]}
                />
              </details>
            </div>
          </div>
        ) : (
          <div className="analysisGrid transition">
            <div>
              <Selector
                label="Campaign"
                value={campaign}
                options={campaigns.map((c) => c[0])}
                change={(i) => {
                  offer(i)
                  setPreview(false)
                }}
              />
              <Segments
                label="Marketing channel"
                options={channels}
                value={channel}
                change={(i) => {
                  setChannel(i)
                  setPreview(false)
                }}
              />
              <Switch
                label={channels[channel] + ' opt-in'}
                on={allowed[channel]}
                change={() => {
                  consent(allowed.map((v, i) => (i === channel ? !v : v)))
                  setPreview(false)
                }}
              />
              <button className="btn outline" disabled={!eligible} onClick={() => setPreview(!preview)}>
                {preview ? 'Hide workflow' : 'Preview workflow'}
              </button>
            </div>
            <div>
              <span className="eyebrow">{channels[channel]} · Preview only</span>
              <h2>{eligible ? 'Alex Morgan' : 'Campaign blocked'}</h2>
              <p>
                {eligible
                  ? copy
                  : 'Enable the simulated channel opt-in to preview a personalized message.'}
              </p>
              {eligible && preview && (
                <Facts
                  items={[
                    ['Segment', 'Gold · Cold drinks'],
                    ['Trigger', trigger],
                    ['Permission', channels[channel] + ' opt-in'],
                    ['Action', 'Draft only · Nothing sent'],
                  ]}
                />
              )}
            </div>
          </div>
        )}
        <p className="source">
          Simulation ·{' '}
          {cafe
            ? 'Fictional records. Cameras count visits. An authorized loyalty scan connects POS and CRM history.'
            : 'Sample camera and business records. All actions stay in this demo.'}
        </p>
      </div>
    </Panel>
  )
}
const businessTabs = [
  'Live Vision',
  'Scene Intelligence',
  'Smart Analytics',
  'Operations',
  'Business Insights',
]
