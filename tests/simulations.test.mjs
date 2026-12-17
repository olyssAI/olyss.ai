import { test } from 'node:test'
import assert from 'node:assert/strict'
import { metrics, percent, money } from '../src/metrics.ts'
import { execution, flows } from '../src/flows.ts'
import { contextOf } from '../src/model.ts'

test('sales, camera and consent totals reconcile across periods', () => {
  for (const addOn of [true, false])
    for (const member of [true, false]) {
      const results = [0, 1, 2].map((i) => metrics(i, addOn, member))
      for (const [i, m] of results.entries()) {
        assert.equal(m.newMembers + m.returning + m.unknown, m.count)
        assert.equal(m.aov, money(m.gross / m.count))
        assert.equal(m.conversion, percent(m.count, m.footfall))
        assert.equal(
          m.count,
          m.orders.reduce((a, b) => a + b),
        )
        assert(m.orders.every((v, j) => v <= m.traffic[j]))
        if (i) {
          const last = results[i - 1]
          assert.equal(m.traffic.at(-1), last.footfall)
          assert.equal(m.orders.at(-1), last.count)
          assert.equal(money(m.revenue.at(-1)), money(last.gross))
        }
      }
      assert.equal(results[0].gross, addOn ? 3700 : 3694)
      assert.equal(results[0].returning, member ? 124 : 123)
      assert.equal(results[1].growth, '18%')
    }
  assert.equal(contextOf('counter'), 'vision')
})
test('workflow branches preserve opt-out, payment and approval constraints', () => {
  const all = Array(6).fill(true)
  for (const [index] of flows.entries())
    for (const branch of [0, 1]) {
      for (let mask = 0; mask < 64; mask++) {
        const enabled = all.map((_, j) => Boolean(mask & (1 << j)))
        const outcome = execution(index, branch, enabled, '')
        outcome.forEach((step, j) => {
          if (!enabled[j]) assert(step.skip)
        })
        if (index === 2 && branch) assert(outcome[4].skip && outcome[3].skip)
        if (index === 1 && branch) assert(outcome[2].skip && outcome[3].skip)
        if (index === 3 && !enabled[3]) assert(outcome[4].skip)
      }
    }
  assert(execution(3, 0, all, '')[3].gate)
  assert(!execution(3, 0, all, 'Approved')[4].skip)
  assert(execution(3, 0, all, 'Rejected')[4].skip)
  assert(!execution(1, 1, all, '')[4].skip)
  assert(!execution(4, 1, all, '')[5].skip)
})
