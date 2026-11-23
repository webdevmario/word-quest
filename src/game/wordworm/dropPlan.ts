import type { Board } from '@/game/wordworm/board';

/**
 * How a tile should move after the board changes.
 * - fall: drop `rows` rows, either sliding down inside its column (gravity)
 *   or, for a new tile, falling in from above the board.
 * - appear: a new tile that grows in place (shuffles and other rerolls).
 */
export type TileMove =
  | { kind: 'fall'; rows: number; col: number }
  | { kind: 'appear'; order: number };

/**
 * Works out the animation for each tile between two boards. Tiles that stay
 * put are left out. When every column's new tiles sit on top (normal gravity),
 * new tiles fall in; otherwise the board was rerolled and they appear in place.
 */
export function dropPlan(before: Board, after: Board): Map<number, TileMove> {
  const was = new Map<number, { c: number; r: number }>();
  before.columns.forEach((col, c) =>
    col.forEach((tile, r) => was.set(tile.id, { c, r }))
  );

  const newCounts = after.columns.map(
    (col) => col.filter((t) => !was.has(t.id)).length
  );
  const gravity = after.columns.every((col, c) =>
    col.every((t, r) => !was.has(t.id) === r < (newCounts[c] ?? 0))
  );

  const plan = new Map<number, TileMove>();
  after.columns.forEach((col, c) =>
    col.forEach((tile, r) => {
      const prev = was.get(tile.id);
      if (!prev) {
        plan.set(
          tile.id,
          gravity
            ? { kind: 'fall', rows: newCounts[c] ?? 0, col: c }
            : { kind: 'appear', order: c + r }
        );
      } else if (prev.c === c && r > prev.r) {
        plan.set(tile.id, { kind: 'fall', rows: r - prev.r, col: c });
      }
    })
  );
  return plan;
}
