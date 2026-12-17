'use client'
import Link from 'next/link'
import { Check } from 'lucide-react'
import { type Selection, Panel, entries } from './panel'
import { useClock, Range } from './shell'

export const agents = [
  {
    id: 'property',
    name: 'Real estate sales',
    channel: 'WhatsApp',
    request: 'I am looking for a two-bedroom apartment in Riyadh with a budget of 80,000 SAR annually.',
    reply:
      'Al Malqa is 78,000 SAR a year. I have photos and a virtual tour. Can you visit Saturday at noon?',
    follow: 'Yes, Saturday at noon works.',
    result: 'Viewing booked · Sat 12 PM',
    actions: [
      ['Requirements captured', 'Two bedrooms'],
      ['Budget identified', 'Riyadh · ≤ 80,000 SAR'],
      ['Listings searched', 'Property database'],
      ['Two matches', 'Al Malqa · Al Yasmin'],
      ['Media retrieved', '12 images · 2 tours'],
      ['Shortlist prepared', '78,000 / 80,000 SAR'],
      ['Lead qualified', 'Viewing accepted'],
      ['Viewing scheduled', 'Saturday · noon'],
      ['CRM updated', 'Riyadh sales team'],
      ['Follow-up prepared', 'Tour link + reminder'],
    ],
  },
  {
    id: 'commerce',
    name: 'E-commerce',
    channel: 'Instagram',
    request: 'Do you have this jacket in medium? I need it by Thursday.',
    reply: 'Navy is in stock. Express delivery arrives Wednesday. Want a checkout link?',
    follow: 'Yes, in navy.',
    result: 'Checkout link ready',
    actions: [
      ['Product identified', 'Tagged jacket'],
      ['Inventory checked', 'Navy · M · 4 left'],
      ['Delivery estimated', 'Wednesday'],
      ['Option shared', 'Express'],
      ['Basket prepared', '1 jacket · M'],
      ['Link drafted', 'Instagram DM'],
    ],
  },
  {
    id: 'restaurant',
    name: 'Restaurant reservations',
    channel: 'Facebook Messenger',
    request: 'Can we get an outdoor table for six tonight?',
    reply: 'We have a patio table at 7 PM. Should I reserve it?',
    follow: 'Yes, please.',
    result: 'Patio table held · 7 PM',
    actions: [
      ['Group size parsed', '6 guests'],
      ['Floor plan checked', 'Patio'],
      ['Slot found', 'Table 14'],
      ['Time offered', 'Tonight · 7 PM'],
      ['Party confirmed', 'Table held'],
      ['Host list updated', 'Patio · 6 covers'],
    ],
  },
  {
    id: 'clinic',
    name: 'Healthcare administration',
    channel: 'Website assistant',
    request: 'Can I move my visit to Monday morning?',
    reply: 'Monday at 9 AM is available. Shall I move your visit?',
    follow: 'Yes, that works.',
    result: 'Calendar updated',
    actions: [
      ['Request received', 'Reschedule'],
      ['Session checked', 'Authorized portal'],
      ['Calendar checked', 'Monday · 9 AM'],
      ['Slot proposed', 'Awaiting consent'],
      ['Change approved', 'Monday confirmed'],
      ['Reminder drafted', 'Patient portal'],
    ],
  },
  {
    id: 'support',
    name: 'Customer support',
    channel: 'Email',
    request: 'My replacement never arrived. Can someone trace it?',
    reply: 'The carrier has no recent scan. May I escalate this to the shipping team?',
    follow: 'Yes, please follow up.',
    result: 'Specialist assigned',
    actions: [
      ['Email classified', 'Missing delivery'],
      ['CRM case located', 'Ticket 186'],
      ['Policy retrieved', 'Knowledge base'],
      ['Trace recommended', 'No scan · 72 h'],
      ['Handover approved', 'Shipping desk'],
      ['Reply drafted', 'Case + tracking link'],
    ],
  },
  {
    id: 'internal',
    name: 'Internal operations',
    channel: 'Multi-agent team',
    request: 'Compare supplier lead times and send me a shortlist for next month.',
    reply: 'The research agent found two vendors within 10 days. Include cost estimates?',
    follow: 'Yes, include both quotes.',
    result: 'Comparison ready',
    actions: [
      ['Brief captured', 'Procurement'],
      ['Research delegated', 'Vendor directory'],
      ['Quotes retrieved', 'Email agent'],
      ['Delivery compared', '6 and 9 days'],
      ['Costs attached', 'Finance assistant'],
      ['Report drafted', 'Internal workspace'],
    ],
  },
]
export function Agents({ index, select }: Selection) {
  const a = agents[index],
    max = a.actions.length * 1.6,
    clock = useClock(max),
    { t, playing } = clock
  const step = Math.min(a.actions.length, Math.floor(t / 1.6) + 1),
    done = t >= max
  const rows = entries([[a.channel, 'Message received'], ...a.actions.slice(0, step)], '11:42', 2)
  const answer = step >= (index === 0 ? 6 : 4),
    agreed = step >= (index === 0 ? 7 : 5)
  return (
    <Panel
      id="agents"
      action="Run agent"
      select={select}
      clock={clock}
      rows={rows}
      footer={
        <div className="moreDemos">
          <span>Specialist tasks</span>
          <Link href="/modules/agents?scenario=pickup">Order matching ↗</Link>
          <Link href="/modules/agents?scenario=unmatched">Staff review ↗</Link>
        </div>
      }
    >
      <div className="agentMap dots">
        <svg className="wiring desk" viewBox="0 0 1200 460" preserveAspectRatio="none" aria-hidden>
          {['M420 225H528', 'M685 225H791'].map((d, i) => (
            <g key={d}>
              <path d={d} />
              <circle cx={i ? 790 : 421} cy="225" r="6" />
              {playing && <path className="signal" pathLength="1" d={d} />}
            </g>
          ))}
        </svg>
        <div className="conversation">
          <div className="eyebrow">{a.channel} · Demo</div>
          <p>{a.request}</p>
          {answer && <p className="blue transition">{a.reply}</p>}
          {agreed && <p className="transition">{a.follow}</p>}
        </div>
        <div className="cube">
          <img src="/media/cube.webp" alt="" />
          {a.name}
        </div>
        <div className="execution">
          <div className="eyebrow">Business actions</div>
          {a.actions
            .slice(0, step)
            .slice(-3)
            .map(([title, value]) => (
              <div key={title} className="transition">
                <Check />
                <b>{title}</b>
                <span>{value}</span>
              </div>
            ))}
        </div>
      </div>
      <div className="taskProgress">
        <b>{done ? a.result : a.actions[step - 1][0]}</b>
        <Range label="Agent progress" value={t} onChange={clock.seek} max={max} />
        <span className="mono">
          {step} / {a.actions.length}
        </span>
      </div>
    </Panel>
  )
}
