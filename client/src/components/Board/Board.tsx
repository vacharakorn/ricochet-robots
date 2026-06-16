import type { RobotColor } from '@ricochet/shared';
import { useGameStore } from '../../store/gameSlice';
import Cell from './Cell';
import Robot from './Robot';

const ROBOT_COLORS: RobotColor[] = ['red', 'blue', 'green', 'yellow'];
const VOID_CELLS = new Set([7 * 16 + 7, 7 * 16 + 8, 8 * 16 + 7, 8 * 16 + 8]);

export default function Board() {
  const gameState = useGameStore((s) => s.gameState);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const selectedRobot = useGameStore((s) => s.selectedRobot);
  const setSelectedRobot = useGameStore((s) => s.setSelectedRobot);

  if (!gameState) return null;

  const { board, robots, demoRobots, target, phase, demonstratorId } = gameState;

  const displayRobots = phase === 'demonstration' ? demoRobots : robots;
  const isDemonstrator = phase === 'demonstration' && myPlayerId === demonstratorId;

  return (
    <div className="relative w-full max-w-[min(90vw,90vh)] aspect-square border-2 border-gray-200">
      {/* Board grid — cells without robots */}
      <div className="grid grid-cols-16 w-full h-full">
        {board.map((walls, idx) => {
          const row = Math.floor(idx / 16);
          const col = idx % 16;
          const isVoid = VOID_CELLS.has(idx);
          const isTargetCell = target !== null && target.row === row && target.col === col;

          return (
            <Cell
              key={idx}
              walls={walls}
              isVoid={isVoid}
              target={isTargetCell ? target : null}
              isTargetCell={isTargetCell}
            />
          );
        })}
      </div>

      {/* Animated robot overlay */}
      {ROBOT_COLORS.map((color) => {
        const pos = displayRobots[color];
        const isAtTarget =
          target !== null &&
          pos.row === target.row &&
          pos.col === target.col &&
          (target.robot === color || target.robot === 'any');

        return (
          <div
            key={color}
            className={`absolute flex items-center justify-center ${isDemonstrator ? 'cursor-pointer' : ''}`}
            style={{
              top: `${(pos.row / 16) * 100}%`,
              left: `${(pos.col / 16) * 100}%`,
              width: '6.25%',
              height: '6.25%',
              transition: 'top 0.18s ease-out, left 0.18s ease-out',
            }}
            onClick={isDemonstrator ? () => setSelectedRobot(color) : undefined}
          >
            <Robot
              color={color}
              isTarget={isAtTarget}
              isSelected={color === selectedRobot && isDemonstrator}
            />
          </div>
        );
      })}
    </div>
  );
}
