import { useState, useEffect } from 'react'
import { motion, animate } from 'motion/react'
import { chartLabels, metrics, periods, percent, money } from './metrics'
import { Segments } from './panel'
import { useSession } from './shell'
export function Facts({ items }: { items: (string | number)[][] }) {
  return (
    <dl className="facts">
      {items.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
function Chart({
  values,
  period,
  label,
  currency = false,
}: {
  values: number[]
  period: number
  label: string
  currency?: boolean
}) {
  const [pin, set] = useState(values.indexOf(Math.max(...values)))
  const fmt = (n: number) => (currency ? money(n) : n.toLocaleString('en-US'))
  return (
    <div className="series">
      <div className="eyebrow">
        {label} · {period === 0 ? 'hour' : period === 1 ? 'day' : 'dates'}{' '}
        <strong>
          {chartLabels[period][pin]}
          {period === 0 ? ':00' : ''}　{fmt(values[pin])}
        </strong>
      </div>
      <div className="bars">
        {values.map((v, i) => (
          <button
            key={i}
            aria-pressed={pin === i}
            aria-label={chartLabels[period][i] + ' · ' + fmt(v)}
            onFocus={() => set(i)}
            onClick={() => set(i)}
          >
            <motion.span
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.36, delay: i * 0.03 }}
              style={{ height: (72 * v) / Math.max(...values) + '%' }}
            />
            {chartLabels[period][i]}
          </button>
        ))}
      </div>
    </div>
  )
}
function Heat({ image, period, zones }: { image: string; period: number; zones: string[] }) {
  const [zone, set] = useState(0)
  const densities = [
    [48, 32, 20],
    [43, 36, 21],
    [39, 35, 26],
  ][period]
  const points =
    image === 'floor'
      ? [
          [49, 27],
          [72, 63],
          [28, 75],
        ]
      : [
          [50, 50],
          [75, 32],
          [22, 72],
        ]
  return (
    <div>
      <div className="heat">
        <img src={'/media/' + image + '.webp'} alt="Simulated movement heatmap" />
        {points.map(([x, y], i) => (
          <button
            key={i}
            style={{ left: x + '%', top: y + '%', width: 20 + densities[i] * 0.7 + '%' }}
            aria-label={zones[i]}
            aria-pressed={zone === i}
            onClick={() => set(i)}
          >
            <span>0{i + 1}</span>
          </button>
        ))}
      </div>
      <p className="source">
        Camera · Movement share　
        <b>
          {zones[zone]} {densities[zone]}%
        </b>
      </p>
    </div>
  )
}
export function Counter({ value }: { value: number }) {
  const { reduced } = useSession()
  const [current, set] = useState(value)
  useEffect(() => {
    if (reduced) {
      set(value)
      return
    }
    const animation = animate(0, value, {
      duration: 0.55,
      ease: 'easeOut',
      onUpdate: (n) => set(Math.round(n)),
    })
    return () => animation.stop()
  }, [value, reduced])
  return (
    <motion.b initial={reduced ? false : { opacity: 0.2, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      {current.toLocaleString('en-US')}
    </motion.b>
  )
}
export function Analytics({
  period,
  setPeriod,
  insights,
  addOn,
  member,
  business,
}: {
  period: number
  setPeriod: (i: number) => void
  insights: boolean
  addOn: boolean
  member: boolean
  business: {
    image: string
    zones: string[]
    measurement: string
    system: string
    advice: string
    rate: number
    volume: number
  }
}) {
  const [view, setView] = useState(0)
  const cafe = business.image === 'floor'
  const m = metrics(period, addOn, member)
  const values = m.traffic.map((n) => Math.round(n * business.volume))
  const total = values.reduce((a, b) => a + b)
  const matches = Math.round(total * business.rate)
  const options = cafe
    ? ['Footfall', 'Orders', 'Revenue', 'Movement', 'Loyalty']
    : ['Throughput', 'Movement']
  const facts = [
    [
      ['Current occupancy', '18 guests'],
      ['Daily visitors', period ? Math.round(m.footfall / [1, 7, 30][period]) + ' avg' : m.footfall],
      ['Peak hours', '5 PM–7 PM'],
      ['Average dwell', [24, 26, 25][period] + ' min'],
      ['Queue now', '4 people · 3 min'],
      ['Tables in use', '8 of 12'],
    ],
    [
      ['Peak orders', '6 PM–7 PM'],
      ['Sales conversion', m.conversion],
      ['New / returning', m.newMembers + ' / ' + m.returning],
      ['Anonymous orders', m.unknown],
      ['Iced Spanish Latte', [62, 390, 1450][period]],
      ['Chocolate croissant', [48, 305, 1134][period] - Number(!addOn)],
    ],
    [
      ['Revenue', money(m.gross)],
      ['Average order', m.aov],
      ['Transactions', m.count],
      ['Cold drinks', m.cold],
      ['Demand change', '+' + m.growth],
    ],
    [
      ['Queue now', '4 people · 3 min'],
      ['Tables in use', '8 / 12'],
      ['Average dwell', [24, 26, 25][period] + ' min'],
    ],
    [
      ['Points earned', m.points.toLocaleString('en-US')],
      ['Member orders', m.newMembers + m.returning],
      ['30-day retention', [68, 67, 65][period] + '%'],
      ['Visits per member', [1.1, 2.2, 7.6][period]],
      ['Offers redeemed', m.redeemed + ' / ' + m.issued],
      ['Redemption rate', percent(m.redeemed, m.issued)],
    ],
  ]
  const suggestions = cafe
    ? [
        [
          'Camera · Footfall',
          'Your busiest period is between 5 PM and 7 PM. Consider opening another checkout counter during the evening rush.',
        ],
        [
          'POS + loyalty',
          percent(m.returning, m.count) +
            ' of orders came from returning members. ' +
            m.unknown +
            ' orders remain anonymous.',
        ],
        [
          'POS · Product mix',
          'Cold beverage demand rose ' +
            m.growth +
            ' over the previous ' +
            ['day', 'week', 'month'][period] +
            '. Prepare extra ice before the rush.',
        ],
        [
          'CRM · Campaigns',
          m.redeemed +
            ' of ' +
            m.issued +
            ' offers were redeemed. Compare afternoon and evening offers in the next opt-in campaign.',
        ],
      ]
    : [
        [
          'Camera · ' + business.measurement,
          total.toLocaleString('en-US') +
            ' observations across the selected period. ' +
            business.zones[0] +
            ' has the most movement.',
        ],
        [
          business.system,
          matches.toLocaleString('en-US') +
            ' matches across ' +
            total.toLocaleString('en-US') +
            ' observations. ' +
            business.advice,
        ],
      ]
  const chart = view === 2 ? m.revenue : view === 1 ? m.orders : values
  return (
    <section className="analytics">
      <div className="line">
        <b className="eyebrow">{insights ? 'AI-generated insights' : 'Simulated analytics'}</b>
        <Segments label="Period" options={periods} value={period} change={setPeriod} />
      </div>
      {insights ? (
        <div key={period} className="brief transition">
          {suggestions.map(([from, copy]) => (
            <div key={from}>
              <span className="eyebrow">{from}</span>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      ) : (
        <>
          <Segments label="Measurement" options={options} value={view} change={setView} />
          <div className="analysisGrid transition" key={period + '-' + view}>
            <div>
              {options[view] === 'Movement' ? (
                <Heat period={period} image={business.image} zones={business.zones} />
              ) : view === 4 ? (
                <>
                  <h2>{percent(m.redeemed, m.issued)} redeemed</h2>
                  <p>Simulated results for earlier offers to opted-in members.</p>
                  <div className="meter">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      style={{ width: percent(m.redeemed, m.issued) }}
                    />
                  </div>
                  <p>Retention tracks members who came back within 30 days of their first visit.</p>
                </>
              ) : (
                <>
                  <h2>
                    {view === 2 ? money(m.gross) : <Counter value={view === 1 ? m.count : total} />}{' '}
                    {view === 2 ? '' : view === 1 ? 'orders' : cafe ? 'visitors' : business.measurement}
                  </h2>
                  <Chart
                    values={chart}
                    period={period}
                    label={view ? 'POS' : 'Camera'}
                    currency={view === 2}
                  />
                </>
              )}
            </div>
            <div>
              <div className="eyebrow">
                {cafe
                  ? [
                      'CCTV · Anonymous counts',
                      'POS + CRM · Orders by customer',
                      'POS · Previous period comparison',
                      'CCTV · Floor activity',
                      'CRM + loyalty · Members only',
                    ][view]
                  : business.system}
              </div>
              <Facts
                items={
                  cafe
                    ? facts[view]
                    : [
                        [business.measurement, total],
                        [business.system, matches],
                        ['Match rate', percent(matches, total)],
                        ['Unmatched', total - matches],
                      ]
                }
              />
              {!cafe && <p>{business.advice}</p>}
            </div>
          </div>
        </>
      )}
    </section>
  )
}
