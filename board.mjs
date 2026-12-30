export const formations = ['4-3-3', '4-4-2', '3-5-2', '4-2-3-1']
export const width = 1050, height = 680
export const clamp = (v, min, max) => Math.max(min, Math.min(v, max))

export function place(x, y) {
  return { x: clamp(Math.round(x), 22, width - 22), y: clamp(Math.round(y), 22, height - 22) }
}

export function lineup(formation, away = false) {
  if (!formations.includes(formation)) throw Error('Choose a supported formation.')
  const lines = [1, ...formation.split('-').map(Number)]
  const team = []
  for (const [i, count] of lines.entries()) {
    const x = Math.round(47 + i * 402 / (lines.length - 1))
    for (let j = 0; j < count; j++) {
      const y = height * (j + 0.5) / count
      team.push({ ...place(away ? width - x : x, y), number: team.length + 1, away })
    }
  }
  return team
}

export function initial() {
  return {
    home: '4-3-3', away: '4-4-2', showAway: true,
    players: [...lineup('4-3-3'), ...lineup('4-4-2', true)],
    ball: { x: width / 2, y: height / 2 }, arrows: []
  }
}

export function resetTeam(state, away, formation) {
  state[away ? 'away' : 'home'] = formation
  state.players.splice(away ? 11 : 0, 11, ...lineup(formation, away))
}
