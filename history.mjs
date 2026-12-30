export function timeline(limit = 60) {
  const past = [], future = []
  return {
    get canUndo() { return past.length > 0 },
    get canRedo() { return future.length > 0 },
    remember(before) {
      past.push(structuredClone(before))
      if (past.length > limit) past.shift()
      future.length = 0
    },
    undo(current) {
      if (!past.length) return current
      future.push(structuredClone(current))
      return past.pop()
    },
    redo(current) {
      if (!future.length) return current
      past.push(structuredClone(current))
      return future.pop()
    }
  }
}
