import { test } from 'node:test'
import assert from 'node:assert/strict'
import { limitOf, alertAt, homeEvents, summary, nextTime, contextOf, order } from '../src/model.ts'
test('order identity and exact event boundaries', () => {
  assert.equal(order.id, '042')
  for (const [time, count] of [
    [0, 0],
    [1.99, 0],
    [2, 1],
    [6, 2],
    [8.99, 2],
    [9, 3],
    [9, 3],
    [0, 0],
  ])
    assert.deepEqual(homeEvents(time), summary.slice(0, count))
})
test('clock clamps on an overshoot and restarts at zero', () => {
  assert.equal(nextTime(8.99, 0.05, 9), 9)
  assert.equal(nextTime(4, -8, 9), 0)
})
test('only allowlisted contexts and limits reach a demo', () => {
  assert.equal(contextOf('constructor'), undefined)
  assert.equal(contextOf('voice'), 'voice')
  for (const bad of ['0', '-1', '12', '5x', '']) assert.equal(limitOf(bad), 5)
  assert.ok(alertAt(limitOf('5')))
  assert.equal(alertAt(limitOf('6')), false)
})
