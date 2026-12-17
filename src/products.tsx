import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Action } from './shell'
import { contexts } from './model'
import { ProductArt } from './product-art'
export const products = [
  {
    id: 'vision',
    name: contexts.vision,
    copy: 'Transform everyday camera infrastructure into customer intelligence, operational visibility and actionable business insights.',
    category: ['retail', 'hospitality', 'operations'],
    crumb: 'Cafés　 /　 Retail',
    question: 'What brings customers back?',
    body: 'Connect everyday cameras to authorized POS and CRM records. See how a visit becomes a preference, a loyalty reward and a reason to return.',
    demo: 'café',
    route: '/modules/vision',
    station: 'Customer intelligence',
    example: 'A returning guest',
    events: [
      ['19:28:01', 'Guest arrived', 'Camera 01'],
      ['19:28:05', 'Member check-in', 'Opt-in scan'],
      ['19:28:11', 'Pairing suggested', 'Latte + croissant'],
    ],
    connect:
      'Existing CCTV for anonymous footfall and queues. Opt-in loyalty check-ins connect purchase history and preferences through authorized POS and CRM integrations.',
    staff:
      'Staff can offer a favourite pairing or open another checkout at peak hours. Personalized campaigns require separate channel consent.',
    alt: 'A guest checks in at the café counter',
  },
  {
    id: 'reception',
    name: contexts.reception,
    copy: 'Handle inbound calls, qualify leads and follow up across languages.',
    category: ['hospitality', 'operations'],
    crumb: 'Appointments',
    question: 'What can a voice agent handle?',
    body: 'Handle reservations, order changes and support calls. Check live availability and prepare follow-ups in the CRM.',
    demo: 'call',
    route: '/modules/voice',
    station: 'Appointment call',
    example: 'Sample conversation',
    events: [
      ['10:15:04', 'Caller asks for Friday', 'New visit'],
      ['10:15:08', 'Two slots available', '10 AM or 2 PM'],
      ['10:15:11', 'Awaiting a choice', 'No booking yet'],
    ],
    connect: 'Phone and WhatsApp voice channels, calendars, inventory, CRM and support systems.',
    staff:
      'If the caller asks for a person or no time fits, the agent can request a callback from your team.',
    alt: 'Sample call waveform',
  },
  {
    id: 'reach',
    name: contexts.reach,
    category: ['retail', 'e-commerce'],
    crumb: 'E-commerce　 /　 AI search',
    copy: 'Connect Shopify or your website, track product mentions in ChatGPT and Claude, and see which listing details to improve.',
    alt: 'Sample trend in AI product mentions',
  },
  {
    id: 'services',
    name: contexts.services,
    category: ['services', 'operations'],
    crumb: 'Services',
    copy: 'Bring us an idea for a new AI product or a feature you want to add to an existing system. We’ll design, build and integrate it with your team.',
    alt: 'Olyss intelligence core connecting inputs and outputs',
  },
]
export const dispatch = {
  id: 'dispatch',
  name: contexts.dispatch,
  copy: 'Track inventory, guide sorting and coordinate warehouse movements.',
  category: ['operations'],
  crumb: 'Logistics',
  question: 'Where should each load go?',
  body: 'Combine camera and sensor signals with warehouse data to trace parcels, spot mismatches and plan routes for autonomous machines.',
  demo: 'sorting',
  route: '/modules/physical-ai',
  station: 'Parcel routing',
  example: 'Sample parcel B-17',
  events: [
    ['09:02:10', 'Parcel located', 'Lane A'],
    ['09:02:11', 'Expected destination', 'Lane B'],
    ['09:02:12', 'Route mismatch', 'Review requested'],
  ],
  connect: 'A line camera, parcel identifiers and the routing data from your warehouse system.',
  staff:
    'An operator reviews a flagged parcel before it moves. Unreadable labels go to the same review queue.',
  alt: 'Blue parcel among cartons on a roller conveyor',
}
export function Rows({ list = products }: { list?: typeof products }) {
  return (
    <div className="rows">
      {list.map(({ id, name, copy, alt }, i) => (
        <Link key={id} className="product" href={'/products/' + id}>
          <div className="thumb" data-olyss-part={i === 0 ? 'catalogue-first-image' : undefined}>
            <ProductArt id={id} alt={alt} />
          </div>
          <div>
            <b className="mono blue">{id === 'services' ? 'SERVICE' : 'CONCEPT'}</b>
            <h3>{name}</h3>
            <p>{copy}</p>
          </div>
          <span className="blue">
            {id === 'services' ? 'Explore services' : 'View concept'} <ArrowUpRight />
          </span>
        </Link>
      ))}
    </div>
  )
}
export function Detail({ item: p }: { item: (typeof products)[number] | typeof dispatch }) {
  if (!p.events) return null
  return (
    <>
      <article className="wrap detail">
        <div className="crumb">
          <Link href="/products">Products</Link>　 /　 {p.crumb}
        </div>
        <div className="productTitle">
          <h1>
            {p.name}
            <span className="blue">.</span>
          </h1>
          <span className="mono blue">CONCEPT</span>
        </div>
        <div className="story">
          <div className="question">
            <h2>{p.question}</h2>
            <p>{p.body}</p>
          </div>
          <div className="example">
            <div className="mono blue">
              {p.station}
              <span>DEMO</span>
            </div>
            <Link
              href={p.route}
              data-olyss-part="concept-media"
              className="detailMedia"
              aria-label={'Open ' + p.demo + ' demo'}
            >
              {p.id === 'vision' ? (
                <img src="/media/order.webp" alt={p.alt} />
              ) : (
                <img src={p.id === 'reception' ? '/media/wave.webp' : '/media/parcel.webp'} alt={p.alt} />
              )}
            </Link>
            <h2>{p.example}</h2>
            {p.events.map(([t, n, d], i) => (
              <div className="record" key={t}>
                <time>{t}</time>
                <b>
                  <i style={{ background: i === 2 && p.id !== 'vision' ? 'var(--blue)' : undefined }} />
                  {n}
                </b>
                <span>{d}</span>
              </div>
            ))}
          </div>
          <div className="detailActions">
            <Action href={p.route}>Open {p.demo} demo</Action>
            <Action href={'/contact?context=' + p.id} kind="outline">
              Discuss this idea
            </Action>
          </div>
        </div>
        {p.id === 'vision' && (
          <div className="capabilities">
            {[
              [
                'Customer intelligence',
                'Smart customer recognition starts with a voluntary loyalty scan. Staff can see previous purchases, favourite products and preferred visiting hours. Guests who skip check-in stay anonymous.',
              ],
              [
                'Loyalty & personalized retargeting',
                'Calculate points from POS transactions, group customers by preferences and preview relevant offers for opted-in WhatsApp or email audiences.',
              ],
              [
                'Footfall & operational monitoring',
                'Measure movement, dwell time, queues and table use. Compare peak hours with orders and revenue for behavioural insights.',
              ],
              [
                'AI-generated recommendations',
                'Compare demand across shifts, identify repeat purchase patterns and recommend when to put more staff on checkout.',
              ],
            ].map(([title, body]) => (
              <details key={title}>
                <summary>{title}</summary>
                <p>{body}</p>
              </details>
            ))}
          </div>
        )}
      </article>
      <section className="notes" data-olyss-part="concept-notes">
        <div className="wrap">
          <div>
            <h2>What connects</h2>
            <p>{p.connect}</p>
          </div>
          <div>
            <h2>When staff step in</h2>
            <p>{p.staff}</p>
          </div>
        </div>
      </section>
    </>
  )
}
