export const periods = ['Today', 'This Week', 'This Month']
export const chartLabels = [
  Array.from({ length: 12 }, (_, i) => String(8 + i).padStart(2, '0')),
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  ['1–2', '3–9', '10–16', '17–23', '24–30'],
]
const visits = [
  [10, 14, 16, 12, 18, 20, 14, 20, 26, 42, 36, 12],
  [184, 210, 232, 200, 300, 314, 240],
  [480, 1320, 1400, 1520, 1680],
]
const sales = [
  [8, 12, 14, 10, 16, 17, 11, 16, 20, 33, 34, 9],
  [150, 177, 194, 165, 250, 264, 200],
  [390, 1050, 1160, 1240, 1400],
]
const total = (values: number[]) => values.reduce((a, b) => a + b, 0)
export const percent = (a: number, b: number) => Math.round((100 * a) / b) + '%'
export const money = (n: number) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
// Each series ends with the same replayed transaction. Its value and attribution can change independently.
export function metrics(period: number, addOn: boolean, member: boolean) {
  const traffic = visits[period],
    orders = sales[period],
    count = total(orders),
    footfall = total(traffic)
  const revenue = orders.map((n, i) => {
    const last = i === orders.length - 1
    const amount =
      period === 0 ? n * 18.5 : period === 1 ? (last ? 3700 : n * 17.8) : last ? 25060 : n * 17.25
    return Math.round((amount - (last && !addOn ? 6 : 0)) * 100) / 100
  })
  const gross = total(revenue),
    returning = [124, 854, 3090][period] - Number(!member),
    newMembers = [56, 350, 1330][period]
  const cold = [92, 590, 2200][period],
    previousCold = [85, 500, 2000][period]
  const issued = [40, 300, 1120][period],
    redeemed = [8, 54, 192][period]
  return {
    footfall,
    traffic,
    count,
    orders,
    revenue,
    gross,
    returning,
    newMembers,
    unknown: count - returning - newMembers,
    conversion: percent(count, footfall),
    aov: money(gross / count),
    cold,
    growth: percent(cold - previousCold, previousCold),
    issued,
    redeemed,
    points: [3900, 26100, 98100][period] + (member ? (addOn ? 55 : 37) : 0),
  }
}
