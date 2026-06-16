import type { CellWalls, Target } from '@ricochet/shared';

const TARGET_COLORS: Record<string, string> = {
  red:    'border-red-500 bg-red-900/40',
  blue:   'border-blue-500 bg-blue-900/40',
  green:  'border-green-500 bg-green-900/40',
  yellow: 'border-yellow-400 bg-yellow-900/40',
  any:    'border-purple-400 bg-purple-900/40',
};

const SYMBOLS: Record<string, string> = {
  moon: '🌙', sun: '☀️', star: '⭐', planet: '🪐', vortex: '🌀',
};

interface Props {
  walls: CellWalls;
  isVoid?: boolean;
  target?: Target | null;
  isTargetCell?: boolean;
}

export default function Cell({ walls, isVoid, target, isTargetCell }: Props) {
  if (isVoid) {
    return <div className="bg-gray-700 border border-gray-600" />;
  }

  const borderClasses = [
    walls.N ? 'border-t-[3px] border-t-gray-200' : 'border-t border-t-gray-700',
    walls.S ? 'border-b-[3px] border-b-gray-200' : 'border-b border-b-gray-700',
    walls.E ? 'border-r-[3px] border-r-gray-200' : 'border-r border-r-gray-700',
    walls.W ? 'border-l-[3px] border-l-gray-200' : 'border-l border-l-gray-700',
  ].join(' ');

  const targetColor = target ? TARGET_COLORS[target.robot] : '';

  return (
    <div
      className={`
        relative flex items-center justify-center aspect-square
        ${borderClasses}
        ${isTargetCell ? `${targetColor} border-2` : 'bg-gray-800'}
      `}
    >
      {isTargetCell && target && (
        <span className="absolute text-xl leading-none opacity-90 select-none">
          {SYMBOLS[target.symbol] ?? target.symbol}
        </span>
      )}
    </div>
  );
}
