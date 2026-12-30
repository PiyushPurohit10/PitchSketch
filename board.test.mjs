import test from 'node:test'
import assert from 'node:assert/strict'
import { initial, lineup, formations, width, place, resetTeam } from './board.mjs'
import { timeline } from './history.mjs'

test('every formation has eleven distinct positions on each side', () => {
  for (const shape of formations) {
    const a = lineup(shape), b = lineup(shape, true)
    assert.equal(new Set(a.map(p => [p.x, p.y].join())).size, 11)
    assert.equal(a.length, 11)
    assert.equal(b.length, 11)
    a.forEach((p, i) => assert.equal(p.x + b[i].x, width))
  }
})
test('changing one team preserves moves on the opposite side', () => {
  const state = initial()
  state.players[20].x = 655
  resetTeam(state, false, '3-5-2')
  assert.equal(state.players[20].x, 655)
  assert.equal(state.players.length, 22)
  assert.deepEqual(place(-1, 703), { x: 22, y: 658 })
})
test('undo snapshots are independent and a new edit cuts the redo branch', () => {
  const edits = timeline(2)
  let state = initial()
  edits.remember(state)
  state.players[0].x = 200
  state = edits.undo(state)
  assert.equal(state.players[0].x, 47)
  state = edits.redo(state)
  assert.equal(state.players[0].x, 200)
  state = edits.undo(state)
  edits.remember(state)
  assert.equal(edits.canRedo, false)
})
