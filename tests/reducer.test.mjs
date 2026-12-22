import test from 'node:test'
import assert from 'node:assert/strict'
import { seed, reducer, balanceOf, mealsThisMonth, totals, todayMeal, boxStatus, returnStreak } from '../src/state/reducer.js'
const run = (s, ...as) => as.reduce(reducer, s)
const T = '2026-12-22'

test('seed matches the brief', () => {
  const s = seed()
  assert.equal(balanceOf(s), 2500)
  assert.equal(mealsThisMonth(s), 18)
  const t = totals(s)
  assert.equal(t.deposited - t.spent, 2500)
  assert.equal(s.boxes.find((b) => b.status === 'out').id, 'TIFFIN-BIT-001')
  assert.equal(new Set(s.ledger.map((x) => x.id)).size, s.ledger.length)
})
test('skip before cut-off credits, restore charges again', () => {
  let s = run(seed(), { type: 'SKIP', id: `${T}-lunch` })
  assert.equal(balanceOf(s), 2605)
  s = run(s, { type: 'SKIP', id: `${T}-lunch` })
  assert.equal(balanceOf(s), 2605)
  assert.equal(balanceOf(run(s, { type: 'RESTORE', id: `${T}-lunch` })), 2500)
})
test('cut-off boundaries', () => {
  for (const [slot, cut] of [['lunch', 720], ['dinner', 1020]]) {
    assert.equal(balanceOf(run(seed(), { type: 'SET_CLOCK', now: cut - 1 }, { type: 'SKIP', id: `${T}-${slot}` })), 2605)
    const s = run(seed(), { type: 'SET_CLOCK', now: cut }, { type: 'SKIP', id: `${T}-${slot}` }, { type: 'SWAP', date: T, slot, kitchen: 'meera', tier: 'essential' })
    assert.equal(balanceOf(s), 2500)
    assert.equal(todayMeal(s, slot).status, 'scheduled')
  }
})
test('swap across tiers adjusts the difference; skipped meal is charged in full', () => {
  const swap = { type: 'SWAP', date: T, slot: 'dinner', kitchen: 'meera', tier: 'protein' }
  assert.equal(balanceOf(run(seed(), swap)), 2470)
  assert.equal(balanceOf(run(seed(), { type: 'SKIP', id: `${T}-dinner` }, swap)), 2470)
  assert.equal(balanceOf(run(seed(), swap, { type: 'SKIP', id: `${T}-dinner` })), 2605)
})
test('advance skip of a future meal costs nothing and survives plan change and day change', () => {
  let s = run(seed(), { type: 'SKIP', id: '2026-12-23-lunch' }, { type: 'SUBSCRIBE', sub: { tier: 'protein' } })
  assert.equal(balanceOf(s), 2500)
  s = run(s, { type: 'NEXT_DAY' })
  assert.equal(todayMeal(s, 'lunch').status, 'skipped')
  assert.equal(balanceOf(s), 2500 - 135)
  assert.equal(mealsThisMonth(s), 20)
})
test('future swaps survive the day change', () => {
  let s = run(seed(), { type: 'SWAP', date: '2026-12-24', slot: 'lunch', kitchen: 'meera', tier: 'standard' }, { type: 'NEXT_DAY' })
  assert.equal(todayMeal(s, 'lunch').kitchen, 'annapurna')
  s = run(s, { type: 'NEXT_DAY' })
  assert.equal(todayMeal(s, 'lunch').kitchen, 'meera')
})
test('collection issues a box and is reversible', () => {
  let s = run(seed(), { type: 'SET_CLOCK', now: 800 })
  assert.equal(mealsThisMonth(s), 19)
  assert.equal(s.boxes.filter((b) => b.status === 'out').length, 2)
  s = run(s, { type: 'SET_CLOCK', now: 600 })
  assert.equal(mealsThisMonth(s), 18)
  assert.equal(s.boxes.filter((b) => b.status === 'out').length, 1)
})
test('return, penalty, refund', () => {
  let s = seed(); const streak = returnStreak(s)
  assert.equal(boxStatus(run(s, { type: 'SET_CLOCK', now: 785 }), s.boxes[0]), 'Pending Return')
  const r = run(s, { type: 'RETURN', id: 'TIFFIN-BIT-001' })
  assert.equal(returnStreak(r), streak + 1)
  assert.equal(balanceOf(run(r, { type: 'PENALTY' })), 2500)
  s = run(s, { type: 'PENALTY' }, { type: 'PENALTY' })
  assert.equal(balanceOf(s), 2350)
  s = run(s, { type: 'MONTH_END', mode: 'refund' })
  assert.equal(balanceOf(s), 0)
  s = run(s, { type: 'NEXT_DAY' })
  assert.equal(todayMeal(s, 'lunch').status, 'hold')
  assert.equal(balanceOf(s), 0)
  s = run(s, { type: 'DEPOSIT', amount: 500 }, { type: 'RESTORE', id: todayMeal(s, 'lunch').id })
  assert.equal(balanceOf(s), 395)
})
test('pause clears upcoming meals only', () => {
  const s = run(seed(), { type: 'PAUSE' })
  assert.equal(s.meals.filter((m) => m.date > s.today).length, 0)
  assert.ok(todayMeal(s, 'lunch'))
})
