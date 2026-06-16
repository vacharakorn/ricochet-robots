import type { BoardWalls, CellWalls, Direction } from '../../shared/types';

type WallSpec = [row: number, col: number, edge: Direction];

/**
 * Classic Ricochet Robots board (one fixed configuration).
 * Walls are stored on the cell that "owns" the edge.
 * A wall on the S edge of (r,c) is the same physical wall as the N edge of (r+1,c).
 */
const INTERIOR_WALLS: WallSpec[] = [
  // ── Quadrant top-left ──────────────────────────────────────────────────────
  [0, 2, 'S'], [1, 2, 'N'],
  [0, 9, 'S'], [1, 9, 'N'],
  [1, 5, 'E'], [1, 6, 'W'],
  [2, 3, 'S'], [3, 3, 'N'],
  [3, 1, 'E'], [3, 2, 'W'],
  [4, 6, 'N'], [3, 6, 'S'],
  [5, 0, 'S'], [6, 0, 'N'],   // left border notch
  [5, 4, 'E'], [5, 5, 'W'],
  [6, 2, 'S'], [7, 2, 'N'],
  [6, 3, 'N'], [5, 3, 'S'],
  // ── Quadrant top-right ─────────────────────────────────────────────────────
  [0, 11, 'S'], [1, 11, 'N'],
  [1, 14, 'S'], [2, 14, 'N'],
  [2, 10, 'E'], [2, 11, 'W'],
  [3, 13, 'S'], [4, 13, 'N'],
  [4, 11, 'W'], [4, 10, 'E'],
  [5, 15, 'N'], [4, 15, 'S'],  // right border notch
  [6, 12, 'E'], [6, 13, 'W'],
  [7, 14, 'S'], [8, 14, 'N'],
  // ── Quadrant bottom-left ───────────────────────────────────────────────────
  [9, 1, 'E'],  [9, 2, 'W'],
  [10, 3, 'S'], [11, 3, 'N'],
  [10, 0, 'S'], [11, 0, 'N'],  // left border notch
  [11, 5, 'S'], [12, 5, 'N'],
  [11, 6, 'N'], [10, 6, 'S'],
  [12, 2, 'E'], [12, 3, 'W'],
  [13, 4, 'S'], [14, 4, 'N'],
  [14, 1, 'E'], [14, 2, 'W'],
  [15, 6, 'N'], [14, 6, 'S'],
  // ── Quadrant bottom-right ──────────────────────────────────────────────────
  [9, 9, 'S'],  [10, 9, 'N'],
  [9, 14, 'E'], [9, 15, 'W'],  // right border notch
  [10, 12, 'S'],[11, 12, 'N'],
  [11, 10, 'E'],[11, 11, 'W'],
  [12, 13, 'S'],[13, 13, 'N'],
  [13, 8, 'E'], [13, 9, 'W'],
  [14, 11, 'S'],[15, 11, 'N'],
  [14, 13, 'W'],[14, 12, 'E'],
  [15, 9, 'N'], [14, 9, 'S'],
];

/** Cells that form the impassable center void (rows 7-8, cols 7-8). */
const CENTER_CELLS: [number, number][] = [
  [7, 7], [7, 8], [8, 7], [8, 8],
];

export function buildBoard(): BoardWalls {
  const walls: BoardWalls = Array.from({ length: 256 }, (): CellWalls => ({
    N: false, S: false, E: false, W: false,
  }));

  // Outer border
  for (let i = 0; i < 16; i++) {
    walls[0 * 16 + i].N = true;
    walls[15 * 16 + i].S = true;
    walls[i * 16 + 0].W = true;
    walls[i * 16 + 15].E = true;
  }

  // Center void — wall all four sides
  const voidEdges: Direction[] = ['N', 'S', 'E', 'W'];
  for (const [r, c] of CENTER_CELLS) {
    for (const edge of voidEdges) {
      walls[r * 16 + c][edge] = true;
    }
  }

  // Interior walls
  for (const [r, c, edge] of INTERIOR_WALLS) {
    walls[r * 16 + c][edge] = true;
  }

  return walls;
}

export const BOARD = buildBoard();
