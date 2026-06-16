import type { BoardWalls, Direction, RobotColor, RobotPositions, Position } from '../../shared/types';

type DeltaMap = Record<Direction, {
  dr: number; dc: number;
  departWall: keyof import('../../shared/types').CellWalls;
  arriveWall: keyof import('../../shared/types').CellWalls;
}>;

const DIRS: DeltaMap = {
  N: { dr: -1, dc:  0, departWall: 'N', arriveWall: 'S' },
  S: { dr:  1, dc:  0, departWall: 'S', arriveWall: 'N' },
  E: { dr:  0, dc:  1, departWall: 'E', arriveWall: 'W' },
  W: { dr:  0, dc: -1, departWall: 'W', arriveWall: 'E' },
};

export function moveRobot(
  walls: BoardWalls,
  robots: RobotPositions,
  color: RobotColor,
  direction: Direction,
): Position {
  let { row, col } = robots[color];
  const { dr, dc, departWall, arriveWall } = DIRS[direction];

  while (true) {
    if (walls[row * 16 + col][departWall]) break;

    const nr = row + dr;
    const nc = col + dc;

    if (nr < 0 || nr > 15 || nc < 0 || nc > 15) break;
    if (walls[nr * 16 + nc][arriveWall]) break;

    const blocked = (Object.keys(robots) as RobotColor[]).some(
      (c) => c !== color && robots[c].row === nr && robots[c].col === nc,
    );
    if (blocked) break;

    row = nr;
    col = nc;
  }

  return { row, col };
}

/** Replay a sequence of moves from a starting position. Used for demo validation. */
export function replayMoves(
  walls: BoardWalls,
  startRobots: RobotPositions,
  moves: { robot: RobotColor; direction: Direction }[],
): RobotPositions {
  const positions: RobotPositions = { ...startRobots };
  for (const { robot, direction } of moves) {
    positions[robot] = moveRobot(walls, positions, robot, direction);
  }
  return positions;
}
