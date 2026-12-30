import { width, height } from './board.mjs'

function pitch(ctx) {
  ctx.fillStyle = '#176047'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#ffffff08'
  for (let i = 0; i < 10; i += 2) ctx.fillRect(i * 105, 0, 105, height)
  ctx.lineWidth = 3
  ctx.strokeStyle = '#e2ffe5ad'
  ctx.strokeRect(10, 10, width - 20, height - 20)
  ctx.beginPath()
  ctx.moveTo(525, 10)
  ctx.lineTo(525, 670)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(525, 340, 90, 0, 2 * Math.PI)
  ctx.stroke()
  ctx.fillStyle = '#ebfff0'
  ctx.fillRect(522, 337, 6, 6)
  for (let side = 0; side < 2; side++) {
    ctx.save()
    if (side) { ctx.translate(width, 0); ctx.scale(-1, 1) }
    ctx.strokeRect(10, 142, 162, 396)
    ctx.strokeRect(10, 249, 54, 182)
    ctx.strokeRect(1, 304, 9, 72)
    ctx.fillRect(115, 337, 6, 6)
    ctx.beginPath()
    ctx.arc(118, 340, 90, -0.9273, 0.9273)
    ctx.stroke()
    ctx.restore()
  }
}

function arrow(ctx, { start, end, run }) {
  const angle = Math.atan2(end.y - start.y, end.x - start.x)
  ctx.save()
  ctx.translate(start.x, start.y)
  ctx.rotate(angle)
  const length = Math.hypot(end.x - start.x, end.y - start.y)
  ctx.strokeStyle = ctx.fillStyle = run ? '#ffd265' : '#ffffff'
  ctx.lineWidth = 5
  if (run) ctx.setLineDash([12, 9])
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(Math.max(0, length - 14), 0)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(length, 0)
  ctx.lineTo(length - 19, -10)
  ctx.lineTo(length - 19, 10)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function draw(ctx, state, preview) {
  ctx.save()
  ctx.scale(ctx.canvas.width / width, ctx.canvas.height / height)
  pitch(ctx)
  for (const move of state.arrows) arrow(ctx, move)
  if (preview) arrow(ctx, preview)
  ctx.font = 'bold 19px system-ui'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const p of state.players) {
    if (p.away && !state.showAway) continue
    ctx.beginPath()
    ctx.arc(p.x, p.y, 20, 0, Math.PI * 2)
    ctx.fillStyle = p.away ? '#ff866f' : '#cbfa8e'
    ctx.fill()
    ctx.strokeStyle = '#0b332b'
    ctx.stroke()
    ctx.fillStyle = '#102c24'
    ctx.fillText(p.number, p.x, p.y)
  }
  const { x, y } = state.ball
  ctx.fillStyle = 'white'
  ctx.beginPath()
  ctx.arc(x, y, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#152b27'
  ctx.beginPath()
  ctx.arc(x, y, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
