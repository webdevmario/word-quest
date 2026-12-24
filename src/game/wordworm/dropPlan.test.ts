import { seededRng } from '@/game/random';
import { createBoard, shuffleBoard, submitPath } from '@/game/wordworm/board';
import { dropPlan } from '@/game/wordworm/dropPlan';

const noFire = { fireChance: 0, fireWordMax: 0 };

describe('dropPlan', () => {
  it('drops tiles above a used tile by one row and new tiles in from above', () => {
    const before = createBoard(seededRng(3));
    const { board: after } = submitPath(
      before,
      [{ c: 2, r: 4 }],
      noFire,
      seededRng(4)
    );
    const plan = dropPlan(before, after);

    const col = after.columns[2]!;
    // The new tile on top falls one row in from above the board.
    expect(plan.get(col[0]!.id)).toEqual({ kind: 'fall', rows: 1, col: 2 });
    // Tiles that were above the used one slide down one row.
    for (let r = 1; r <= 4; r++) {
      expect(plan.get(col[r]!.id)).toEqual({ kind: 'fall', rows: 1, col: 2 });
    }
    // Tiles below it, and other columns, stay put.
    for (let r = 5; r < 8; r++) {
      expect(plan.has(col[r]!.id)).toBe(false);
    }
    expect(plan.has(after.columns[0]![0]!.id)).toBe(false);
  });

  it('makes rerolled tiles appear in place instead of falling', () => {
    const before = createBoard(seededRng(5));
    before.columns[1]![5]!.fire = true;
    const after = shuffleBoard(before, seededRng(6));
    const plan = dropPlan(before, after);

    const fireId = after.columns[1]![5]!.id;
    expect(plan.has(fireId)).toBe(false);
    expect(plan.get(after.columns[0]![0]!.id)?.kind).toBe('appear');
    expect(plan.get(after.columns[1]![7]!.id)?.kind).toBe('appear');
  });

  it('drops a whole new board in from above', () => {
    const before = createBoard(seededRng(7));
    const after = createBoard(seededRng(8));
    // Fresh boards reuse ids from 1, so shift them to look brand new.
    after.columns.forEach((col) => col.forEach((t) => (t.id += 1000)));
    const plan = dropPlan(before, after);
    expect(plan.get(after.columns[3]![2]!.id)).toEqual({
      kind: 'fall',
      rows: 8,
      col: 3,
    });
  });
});
