import { initial, formations, place, width, height, resetTeam } from './board.mjs'
import { timeline } from './history.mjs'
import { draw } from './draw.mjs'

const $ = id => document.getElementById(id)
const canvas = $('pitch'), ctx = canvas.getContext('2d')
const history = timeline()
const key = 'pitchsketch.board.v1'
let state = initial(), tool = 'move', drag = null
const inside = p => p && p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved && formations.includes(saved.home) && formations.includes(saved.away)
        && saved.players.length === 22 && saved.players.every(inside) && inside(saved.ball)
        && saved.arrows.every(a => inside(a.start) && inside(a.end))) state = saved
  } catch { /* Storage may be blocked or have a different schema. */ }
}

function sync() {
  draw(ctx, state)
  for (const team of ['home', 'away']) $(team).value = state[team]
  $('showAway').checked = state.showAway
  $('away').disabled = !state.showAway
  $('undo').disabled = !history.canUndo
  $('redo').disabled = !history.canRedo
  $('clear').disabled = !state.arrows.length
  try {
    localStorage.setItem(key, JSON.stringify(state))
    $('status').textContent = 'Saved in this browser'
  } catch { $('status').textContent = 'Storage unavailable. Save a PNG before leaving.' }
}

function edit(change) {
  if (drag) return
  history.remember(state)
  change()
  sync()
}

for (const team of ['home', 'away']) {
  for (const shape of formations) $(team).add(new Option(shape, shape))
  $(team).onchange = () => edit(() => resetTeam(state, team === 'away', $(team).value))
}
$('showAway').onchange = () => edit(() => { state.showAway = $('showAway').checked })
$('clear').onclick = () => edit(() => { state.arrows = [] })
$('reset').onclick = () => edit(() => { state = initial() })
for (const action of ['undo', 'redo']) {
  $(action).onclick = () => {
    if (drag) return
    state = history[action](state)
    sync()
  }
}

const tips = {
  move: 'Drag a numbered player or the ball to reposition it.',
  pass: 'Drag across the pitch to draw a solid passing arrow.',
  run: 'Drag across the pitch to mark a run with a dashed arrow.'
}
const buttons = document.querySelectorAll('[data-tool]')
for (const button of buttons) button.onclick = () => {
  if (drag) return
  tool = button.dataset.tool
  for (const b of buttons) b.setAttribute('aria-pressed', String(b === button))
  canvas.style.cursor = tool === 'move' ? 'grab' : 'crosshair'
  $('tip').textContent = tips[tool]
}

function point(e) {
  const box = canvas.getBoundingClientRect()
  return place((e.clientX - box.left) * width / box.width, (e.clientY - box.top) * height / box.height)
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
canvas.onpointerdown = e => {
  if (drag || e.button !== 0) return
  const start = point(e)
  let piece
  if (tool === 'move') {
    const players = state.players.filter(p => state.showAway || !p.away)
    piece = [state.ball, ...players].sort((a, b) => distance(a, start) - distance(b, start))[0]
    if (distance(piece, start) > (e.pointerType === 'touch' ? 43 : 27)) return
  }
  canvas.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, before: structuredClone(state), start, piece }
}
canvas.onpointermove = e => {
  if (drag?.id !== e.pointerId) return
  const end = point(e)
  if (drag.piece) Object.assign(drag.piece, end)
  draw(ctx, state, drag.piece ? null : { start: drag.start, end, run: tool === 'run' })
}
canvas.onpointerup = e => {
  if (drag?.id !== e.pointerId) return
  const { before, start, piece } = drag
  const end = point(e)
  drag = null
  if (distance(start, end) < (piece ? 2 : 22)) state = before
  else {
    history.remember(before)
    if (piece) Object.assign(piece, end)
    else state.arrows.push({ start, end, run: tool === 'run' })
  }
  sync()
}
canvas.onpointercancel = canvas.onlostpointercapture = e => {
  if (drag?.id !== e.pointerId) return
  state = drag.before
  drag = null
  sync()
}
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || !['z', 'y'].includes(e.key.toLowerCase())) return
  e.preventDefault()
  $(e.shiftKey || e.key.toLowerCase() === 'y' ? 'redo' : 'undo').click()
})
$('export').onclick = () => canvas.toBlob(blob => {
  if (!blob) { $('status').textContent = 'Image export failed.'; return }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'pitchsketch-' + state.home + '.png'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}, 'image/png')
load()
sync()
