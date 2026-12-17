export const modules = [
  [
    'vision',
    'Vision',
    'Computer vision',
    'Understand your customers, their preferences and everything happening inside your business.',
    'Follow a customer journey',
  ],
  [
    'voice',
    'Voice',
    'Voice intelligence',
    'AI voice agents that understand conversations, assist customers and perform business tasks.',
    'Handle a call',
  ],
  [
    'agents',
    'Agents',
    'Autonomous agents',
    'AI agents that understand objectives, make decisions and execute tasks across your business.',
    'Qualify a lead',
  ],
  [
    'automation',
    'Automation',
    'Business automation',
    'Connect your tools, automate repetitive work and build intelligent workflows around your business.',
    'Connect business systems',
  ],
  [
    'physical-ai',
    'Physical AI',
    'Physical AI',
    'Intelligence that perceives, understands and acts in the physical world.',
    'Simulate an industrial task',
  ],
]
export const order = { id: '042', items: '2 × Flat white', time: '14:30' }
export const ticket = 'Order #' + order.id
export const message = 'Your order #' + order.id + ' is ready.'
export type Entry = [string, string, string]
export const summary: Entry[] = [
  ['14:28:12', 'Bag detected', 'Pickup counter'],
  ['14:28:16', 'Ticket matched', ticket],
  ['14:28:19', 'Message simulated', 'Ready for pickup'],
]
export const contexts = {
  'cafe-pickup': 'Café pickup demo',
  'retail-queue': 'Retail queue demo',
  voice: 'Voice intelligence',
  agents: 'Autonomous agents',
  automation: 'Business automation',
  'physical-ai': 'Physical AI',
  vision: 'Olyss Vision',
  reception: 'Olyss Reception',
  reach: 'Olyss Reach',
  services: 'Custom AI services',
  dispatch: 'Olyss Dispatch',
  general: 'General enquiry',
}
export type Context = keyof typeof contexts
export function contextOf(value?: string): Context | undefined {
  if (value === 'counter') return 'vision'
  return value && Object.hasOwn(contexts, value) ? (value as Context) : undefined
}
export const limitOf = (v?: string) => (v && /^(10|[1-9])$/.test(v) ? Number(v) : 5)
export const alertAt = (limit: number) => limit <= 5
export const homeEvents = (time: number) => summary.slice(0, [2, 6, 9].filter((x) => time >= x).length)
export const nextTime = (t: number, delta: number, max: number) => Math.min(max, Math.max(0, t + delta))
export type Query = Promise<Record<string, string | undefined>>
