# PitchSketch

A football tactics board for sketching a press, a passing triangle or a run in behind. The pitch and markers are drawn with the Canvas API. No accounts, tracking scripts or external graphics are required.

## Try it

Serve this directory with `python -m http.server 8000` and open [localhost](http://localhost:8000).

1. Pick a formation for each team. The home team attacks from the left.
2. Select **Move** to drag a player or the ball. Toggle the opposition to isolate your team.
3. Choose **Pass** for solid white arrows or **Run** for dashed yellow ones. Drag from the starting point toward the destination.
4. Use **Undo** and **Redo** (Ctrl/Cmd + Z and Ctrl/Cmd + Shift + Z). Resetting the board is reversible.
5. Choose **Save PNG** for a 2100 × 1360 image. The current board is saved in this browser when local storage is available.

## Design and testing

The layout uses a logical 1050 × 680 coordinate system. Pointer events map screen coordinates back to the pitch, so repositioning works on resized screens. Each completed move produces one history entry. Undo stores up to 60 board snapshots.

Run `node --test board.test.mjs` with Node 22+ to verify all formation presets, boundary handling, team isolation and undo/redo behavior.
